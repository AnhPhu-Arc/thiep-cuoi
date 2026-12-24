/* ==========================================================================
   GUEST LINK GENERATOR & SENT/UNSENT MANAGER — ANH PHÚ & THẢO NGUYÊN
   ========================================================================== */
(function () {
  const CFG = window.WEDDING_CONFIG;
  const GUESTS_KEY = "wedding_ap_tn_guest_list_v1";
  const BASE_URL_KEY = "wedding_ap_tn_base_url_v1";
  const LOCAL_RSVP_KEY = "wedding_ap_tn_rsvps_v1";
  const LOCAL_RSVP_NHAGAI_KEY = "wedding_tn_ap_nhagai_rsvps_v1";

  const baseUrlInput = document.getElementById("base-url-input");
  const cardTypeInput = document.getElementById("guest-card-type");
  const nameInput = document.getElementById("guest-name-input");
  const prefixInput = document.getElementById("guest-prefix-input");
  const sideInput = document.getElementById("guest-side-input");
  const noteInput = document.getElementById("guest-note-input");
  const livePreview = document.getElementById("live-link-preview");

  const searchInput = document.getElementById("search-guests");
  const filterCardType = document.getElementById("filter-card-type");
  const filterSide = document.getElementById("filter-side");

  let guests = loadGuests();
  let rsvps = [];
  let activeStatusFilter = "pending"; // "pending" | "sent" | "all"

  /* Toast */
  let toastTimer;
  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("is-shown");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-shown"), 2600);
  }

  /* Format short Vietnamese time */
  function formatTime(iso) {
    if (!iso) return "";
    try {
      const d = new Date(iso);
      const pad = (n) => String(n).padStart(2, "0");
      return `${pad(d.getHours())}:${pad(d.getMinutes())} · ${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
    } catch {
      return "";
    }
  }

  /* Default Base URL detection */
  function detectDefaultBaseUrl() {
    const saved = localStorage.getItem(BASE_URL_KEY);
    if (saved) return saved;
    const url = new URL("./", window.location.href);
    return url.origin + url.pathname;
  }

  baseUrlInput.value = detectDefaultBaseUrl();
  baseUrlInput.addEventListener("input", () => {
    localStorage.setItem(BASE_URL_KEY, baseUrlInput.value.trim());
    updateLivePreview();
    renderGuestsTable();
  });

  function buildGuestLink(guest) {
    const rawBase = baseUrlInput.value.trim() || detectDefaultBaseUrl();
    const isNhaGai = guest.cardType === "nha-gai";
    try {
      const baseNormalized = rawBase.endsWith("/")
        ? rawBase
        : rawBase.replace(/\/[^/]*\.html$/i, "/");
      const targetUrl = isNhaGai
        ? new URL("nha-gai.html", baseNormalized)
        : new URL(baseNormalized);
      targetUrl.searchParams.set("to", guest.name);
      if (guest.prefix && guest.prefix !== "Trân trọng kính mời") {
        targetUrl.searchParams.set("p", guest.prefix);
      }
      if (guest.side) {
        targetUrl.searchParams.set("side", guest.side);
      }
      return targetUrl.toString();
    } catch {
      const sep = rawBase.includes("?") ? "&" : "?";
      return `${rawBase}${sep}to=${encodeURIComponent(guest.name)}`;
    }
  }

  function buildZaloMessage(guest) {
    const link = buildGuestLink(guest);
    if (guest.cardType === "nha-gai") {
      return [
        `${guest.prefix || "Trân trọng kính mời"} ${guest.name},`,
        ``,
        `Gia đình nhà gái & vợ chồng em (Thảo Nguyên & Anh Phú) xin gửi tấm thiệp cưới online và trân trọng kính mời ${guest.name} đến chung vui Lễ Vu Quy & Tiệc Cưới vào Thứ Bảy, ngày 16/01/2027 (09:00 làm lễ, 11:00 đón khách tại Tư gia, thôn An Vinh, xã Tân Lập, Lâm Đồng).`,
        ``,
        `Xem thiệp mời & bản đồ chỉ đường tại đây ạ:`,
        link,
        ``,
        `Rất hân hạnh được đón tiếp ${guest.name}! 🌸`
      ].join("\n");
    }
    return [
      `${guest.prefix || "Trân trọng kính mời"} ${guest.name},`,
      ``,
      `Vợ chồng em (Anh Phú & Thảo Nguyên) xin gửi tấm thiệp cưới online và trân trọng kính mời ${guest.name} đến chung vui Lễ Tân Hôn & Tiệc Cưới vào Chủ Nhật, ngày 17/01/2027 (09:00 làm lễ, 11:00 đón khách tại Tư gia, thôn Tà Mon, xã Tân Lập, Lâm Đồng).`,
      ``,
      `Xem thiệp mời & bản đồ chỉ đường tại đây ạ:`,
      link,
      ``,
      `Rất hân hạnh được đón tiếp ${guest.name}! ❤️`
    ].join("\n");
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    showToast(successMsg);
  }

  /* Persistence */
  function loadGuests() {
    try {
      const raw = localStorage.getItem(GUESTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveGuests() {
    localStorage.setItem(GUESTS_KEY, JSON.stringify(guests));
    updateStats();
  }

  async function syncGuestToSheets(guest) {
    if (!CFG.GAS_WEB_APP_URL) return;
    try {
      await fetch(CFG.GAS_WEB_APP_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "guest",
          ...guest,
          link: buildGuestLink(guest)
        })
      });
    } catch (_) {}
  }

  function markGuestSent(guest, isSent) {
    guest.sent = Boolean(isSent);
    guest.sentAt = isSent ? new Date().toISOString() : "";
    saveGuests();
    renderGuestsTable();
  }

  function addGuest({ name, prefix, side, note, cardType, sent = false }) {
    const cleanName = name.trim();
    if (!cleanName) return null;
    const type = cardType || "nha-trai";

    const existing = guests.find(
      (g) => g.name.toLowerCase() === cleanName.toLowerCase() && (g.cardType || "nha-trai") === type
    );
    if (existing) {
      existing.prefix = prefix;
      existing.side = side;
      existing.note = note;
      existing.cardType = type;
      if (sent) {
        existing.sent = true;
        existing.sentAt = new Date().toISOString();
      }
      saveGuests();
      renderGuestsTable();
      return existing;
    }

    const item = {
      id: "g_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      name: cleanName,
      cardType: type,
      prefix: prefix || "Trân trọng kính mời",
      side: side || (type === "nha-gai" ? "Nhà Gái" : "Nhà Trai"),
      note: (note || "").trim(),
      sent: Boolean(sent),
      sentAt: sent ? new Date().toISOString() : "",
      createdAt: new Date().toISOString()
    };
    guests.unshift(item);
    saveGuests();
    syncGuestToSheets(item);
    renderGuestsTable();
    return item;
  }

  /* Live Preview */
  function updateLivePreview() {
    const name = nameInput.value.trim();
    if (!name) {
      livePreview.textContent = "— Nhập tên khách để xem link —";
      return;
    }
    livePreview.textContent = buildGuestLink({
      name,
      cardType: cardTypeInput ? cardTypeInput.value : "nha-trai",
      prefix: prefixInput.value,
      side: sideInput.value
    });
  }

  if (cardTypeInput) {
    cardTypeInput.addEventListener("change", () => {
      sideInput.value = cardTypeInput.value === "nha-gai" ? "Nhà Gái" : "Nhà Trai";
      updateLivePreview();
    });
  }

  [nameInput, prefixInput, sideInput].forEach((el) => el.addEventListener("input", updateLivePreview));

  function getFormGuest() {
    const name = nameInput.value.trim();
    if (!name) {
      showToast("Vui lòng nhập tên khách mời!");
      nameInput.focus();
      return null;
    }
    return {
      name,
      cardType: cardTypeInput ? cardTypeInput.value : "nha-trai",
      prefix: prefixInput.value,
      side: sideInput.value,
      note: noteInput.value.trim()
    };
  }

  function clearSingleForm() {
    nameInput.value = "";
    noteInput.value = "";
    updateLivePreview();
    nameInput.focus();
  }

  /* Create Actions */
  document.getElementById("btn-save-only").addEventListener("click", () => {
    const data = getFormGuest();
    if (!data) return;
    const item = addGuest({ ...data, sent: false });
    setStatusSubtab("pending");
    showToast(`Đã tạo & lưu "${item.name}" vào mục Chưa gửi!`);
    clearSingleForm();
  });

  document.getElementById("btn-save-copy-msg").addEventListener("click", () => {
    const data = getFormGuest();
    if (!data) return;
    const item = addGuest({ ...data, sent: true });
    copyText(buildZaloMessage(item), `Đã copy tin Zalo & chuyển "${item.name}" sang Đã gửi!`);
    clearSingleForm();
  });

  document.getElementById("btn-save-copy-link").addEventListener("click", () => {
    const data = getFormGuest();
    if (!data) return;
    const item = addGuest({ ...data, sent: true });
    copyText(buildGuestLink(item), `Đã copy link & chuyển "${item.name}" sang Đã gửi!`);
    clearSingleForm();
  });

  document.getElementById("btn-preview-live").addEventListener("click", () => {
    const data = getFormGuest();
    if (!data) return;
    window.open(buildGuestLink(data), "_blank", "noopener");
  });

  /* Batch Import -> Always adds to Pending (Chưa gửi) */
  const batchCardTypeEl = document.getElementById("batch-card-type");
  if (batchCardTypeEl) {
    batchCardTypeEl.addEventListener("change", () => {
      document.getElementById("batch-side").value =
        batchCardTypeEl.value === "nha-gai" ? "Nhà Gái" : "Nhà Trai";
    });
  }

  document.getElementById("btn-batch-add").addEventListener("click", () => {
    const raw = document.getElementById("batch-names").value;
    const cardType = batchCardTypeEl ? batchCardTypeEl.value : "nha-trai";
    const prefix = document.getElementById("batch-prefix").value;
    const side = document.getElementById("batch-side").value;
    const lines = raw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (!lines.length) {
      showToast("Vui lòng nhập ít nhất 1 tên khách mời!");
      return;
    }

    lines.reverse().forEach((name) =>
      addGuest({ name, cardType, prefix, side, note: "", sent: false })
    );
    document.getElementById("batch-names").value = "";
    switchTab("tab-create");
    setStatusSubtab("pending");
    showToast(`Đã tạo ${lines.length} thiệp mới trong mục Chưa gửi!`);
  });

  /* Subtabs (Chưa gửi / Đã gửi / Tất cả) */
  function setStatusSubtab(status) {
    activeStatusFilter = status;
    document.querySelectorAll(".subtab-btn").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.status === status);
    });
    const bulkBtn = document.getElementById("btn-bulk-mark-sent");
    if (bulkBtn) {
      bulkBtn.style.display = status === "sent" ? "none" : "inline-flex";
    }
    renderGuestsTable();
  }

  document.querySelectorAll(".subtab-btn").forEach((btn) => {
    btn.addEventListener("click", () => setStatusSubtab(btn.dataset.status));
  });

  /* Clickable Top Stat Cards -> Jump directly to the right view! */
  document.getElementById("stat-card-all")?.addEventListener("click", () => {
    switchTab("tab-create");
    setStatusSubtab("all");
    document.getElementById("guest-manager-card")?.scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("stat-card-pending")?.addEventListener("click", () => {
    switchTab("tab-create");
    setStatusSubtab("pending");
    document.getElementById("guest-manager-card")?.scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("stat-card-sent")?.addEventListener("click", () => {
    switchTab("tab-create");
    setStatusSubtab("sent");
    document.getElementById("guest-manager-card")?.scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("stat-card-rsvp")?.addEventListener("click", () => {
    switchTab("tab-rsvp");
  });

  /* Filter & Render Guests Table */
  [searchInput, filterCardType, filterSide].forEach((el) =>
    el.addEventListener("input", renderGuestsTable)
  );

  function getFilteredGuests(overrideStatus) {
    const q = searchInput.value.trim().toLowerCase();
    const cType = filterCardType.value;
    const side = filterSide.value;
    const status = overrideStatus ?? activeStatusFilter;

    return guests.filter((g) => {
      const gType = g.cardType || "nha-trai";
      if (cType !== "all" && gType !== cType) return false;
      if (side !== "all" && g.side !== side) return false;
      if (status === "sent" && !g.sent) return false;
      if (status === "pending" && g.sent) return false;
      if (q && !g.name.toLowerCase().includes(q) && !(g.note || "").toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderGuestsTable() {
    const tbody = document.getElementById("guests-tbody");
    const filtered = getFilteredGuests();

    if (!filtered.length) {
      const emptyMsg =
        activeStatusFilter === "pending"
          ? "Tuyệt vời! Không còn thiệp nào chưa gửi (hoặc bạn hãy nhập tên khách ở phía trên để tạo thiệp mới)."
          : activeStatusFilter === "sent"
          ? "Chưa có thiệp nào được đánh dấu Đã gửi. Bấm Copy Link / Copy Tin Zalo ở mục Chưa gửi để chuyển sang đây!"
          : "Chưa có khách mời nào trong danh sách. Hãy nhập tên ở phía trên để tạo thiệp!";
      tbody.innerHTML = `<tr><td colspan="5" class="empty-state">${emptyMsg}</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map((g) => {
        const link = buildGuestLink(g);
        const statusHtml = g.sent
          ? `<span class="badge badge-yes">✅ Đã gửi</span>
             <div class="meta-sub">${g.sentAt ? "Lúc " + formatTime(g.sentAt) : "Đã hoàn tất"}</div>`
          : `<span class="badge badge-pending">⏳ Chưa gửi</span>
             <div class="meta-sub">${g.createdAt ? "Tạo " + formatTime(g.createdAt) : "Chờ gửi"}</div>`;

        const primaryActions = g.sent
          ? `<button type="button" class="btn btn-sm" data-act="copy-msg">💬 Copy Lại Tin</button>
             <button type="button" class="btn btn-sm" data-act="copy-link">📋 Copy Link</button>
             <button type="button" class="btn btn-sm btn-amber" data-act="mark-pending">↩ Chưa gửi</button>`
          : `<button type="button" class="btn btn-sm btn-primary" data-act="copy-msg">💬 Copy Tin &amp; Gửi</button>
             <button type="button" class="btn btn-sm btn-success" data-act="copy-link">📋 Copy Link</button>
             <button type="button" class="btn btn-sm" data-act="mark-sent" title="Đánh dấu đã gửi">✓ Đã gửi</button>`;

        return `
        <tr data-id="${g.id}">
          <td>${statusHtml}</td>
          <td>
            <strong>${escapeHtml(g.name)}</strong>
            ${g.note ? `<div class="meta-sub">${escapeHtml(g.note)}</div>` : ""}
          </td>
          <td>
            <span class="badge">${g.cardType === "nha-gai" ? "🌸 Nhà Gái 16/01" : "🔴 Nhà Trai 17/01"}</span>
            <div class="meta-sub">${escapeHtml(g.side)}</div>
          </td>
          <td><a class="link-mini" href="${escapeHtml(link)}" target="_blank" rel="noopener">${escapeHtml(link)}</a></td>
          <td>
            <div class="row-actions">
              ${primaryActions}
              <a href="${escapeHtml(link)}" target="_blank" rel="noopener" class="btn btn-sm">👁</a>
              <button type="button" class="btn btn-sm btn-danger" data-act="delete" title="Xóa">✕</button>
            </div>
          </td>
        </tr>`;
      })
      .join("");
  }

  document.getElementById("guests-tbody").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const tr = btn.closest("tr");
    const id = tr?.dataset.id;
    const guest = guests.find((g) => g.id === id);
    if (!guest) return;

    const act = btn.dataset.act;
    if (act === "mark-sent") {
      markGuestSent(guest, true);
      showToast(`Đã chuyển "${guest.name}" sang mục Đã gửi ✅`);
    } else if (act === "mark-pending") {
      markGuestSent(guest, false);
      showToast(`Đã đưa "${guest.name}" về mục Chưa gửi ⏳`);
    } else if (act === "copy-link") {
      markGuestSent(guest, true);
      copyText(buildGuestLink(guest), `Đã copy link & đánh dấu Đã gửi cho ${guest.name} ✅`);
    } else if (act === "copy-msg") {
      markGuestSent(guest, true);
      copyText(buildZaloMessage(guest), `Đã copy tin Zalo & đánh dấu Đã gửi cho ${guest.name} ✅`);
    } else if (act === "delete") {
      if (confirm(`Xóa "${guest.name}" khỏi danh sách?`)) {
        guests = guests.filter((g) => g.id !== id);
        saveGuests();
        renderGuestsTable();
        showToast("Đã xóa khách mời.");
      }
    }
  });

  /* Bulk Mark Filtered Pending as Sent */
  document.getElementById("btn-bulk-mark-sent")?.addEventListener("click", () => {
    const pendingList = getFilteredGuests("pending");
    if (!pendingList.length) {
      showToast("Không có thiệp chưa gửi nào để đánh dấu.");
      return;
    }
    if (!confirm(`Đánh dấu tất cả ${pendingList.length} thiệp đang lọc là Đã gửi?`)) return;
    const now = new Date().toISOString();
    pendingList.forEach((g) => {
      g.sent = true;
      g.sentAt = now;
    });
    saveGuests();
    renderGuestsTable();
    showToast(`Đã đánh dấu ${pendingList.length} thiệp là Đã gửi ✅`);
  });

  /* Backup & Restore JSON */
  document.getElementById("btn-backup-json").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(guests, null, 2)], { type: "application/json" });
    downloadBlob(blob, "danh-sach-khach-moi-backup.json");
    showToast("Đã tải file sao lưu JSON!");
  });

  document.getElementById("import-json-file").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (Array.isArray(parsed)) {
          guests = parsed;
          saveGuests();
          renderGuestsTable();
          showToast(`Đã khôi phục ${guests.length} thiệp khách mời!`);
        }
      } catch {
        showToast("File JSON không hợp lệ!");
      }
    };
    reader.readAsText(file);
  });

  /* CSV Export Helpers (UTF-8 BOM for Vietnamese Excel) */
  function csvCell(val) {
    return `"${String(val ?? "").replace(/"/g, '""')}"`;
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function exportGuestsCsv(list, filename) {
    const header = [
      "Tên khách mời",
      "Mẫu thiệp",
      "Lời mời",
      "Nhóm",
      "Trạng thái",
      "Thời gian gửi",
      "Ghi chú",
      "Link thiệp riêng"
    ];
    const rows = list.map((g) => [
      g.name,
      g.cardType === "nha-gai" ? "Nhà Gái (16/01/2027)" : "Nhà Trai (17/01/2027)",
      g.prefix,
      g.side,
      g.sent ? "Đã gửi" : "Chưa gửi",
      g.sentAt ? formatTime(g.sentAt) : "",
      g.note || "",
      buildGuestLink(g)
    ]);
    const csv = "\uFEFF" + [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
    downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8;" }), filename);
  }

  document.getElementById("btn-export-guests-csv").addEventListener("click", () => {
    exportGuestsCsv(guests, "danh-sach-tat-ca-thiep.csv");
    showToast("Đã xuất file Excel tất cả thiệp!");
  });

  document.getElementById("btn-export-pending-csv").addEventListener("click", () => {
    const pending = guests.filter((g) => !g.sent);
    if (!pending.length) {
      showToast("Không còn thiệp nào chưa gửi!");
      return;
    }
    exportGuestsCsv(pending, "danh-sach-thiep-chua-gui.csv");
    showToast(`Đã xuất Excel ${pending.length} thiệp chưa gửi!`);
  });

  /* RSVP Tab */
  async function loadRsvps() {
    const noteEl = document.getElementById("rsvp-source-note");
    let localItems = [];
    try {
      const groomList = JSON.parse(localStorage.getItem(LOCAL_RSVP_KEY) || "[]");
      const brideList = JSON.parse(localStorage.getItem(LOCAL_RSVP_NHAGAI_KEY) || "[]");
      localItems = [...brideList, ...groomList];
    } catch {}

    rsvps = localItems;

    if (CFG.GAS_WEB_APP_URL) {
      noteEl.textContent = "Đang đồng bộ trực tiếp từ Google Sheets của bạn.";
      try {
        const res = await fetch(`${CFG.GAS_WEB_APP_URL}?action=rsvps`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.items)) {
            rsvps = data.items;
          }
        }
      } catch {
        noteEl.textContent = "Không kết nối được Google Sheets — đang hiển thị dữ liệu lưu trên trình duyệt này.";
      }
    } else {
      noteEl.textContent =
        "Đang hiển thị dữ liệu RSVP trên trình duyệt này. Để lưu tập trung mọi khách mời từ xa, hãy dán link Google Apps Script vào file js/config.js (xem HUONG-DAN-SU-DUNG.md).";
    }

    renderRsvpTable();
    updateStats();
  }

  function renderRsvpTable() {
    const tbody = document.getElementById("rsvp-tbody");
    if (!rsvps.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="empty-state">Chưa có khách nào gửi xác nhận tham dự.</td></tr>`;
      return;
    }

    tbody.innerHTML = rsvps
      .map(
        (r) => `
      <tr>
        <td><strong>${escapeHtml(r.name)}</strong></td>
        <td>${escapeHtml(r.phone || "—")}</td>
        <td><span class="badge">${escapeHtml(r.side || "—")}</span></td>
        <td>
          ${
            r.attendance === "yes"
              ? '<span class="badge badge-yes">Sẽ tham dự</span>'
              : '<span class="badge badge-no">Gửi lời chúc từ xa</span>'
          }
        </td>
        <td>${r.attendance === "yes" ? escapeHtml(r.guests || 1) : 0}</td>
        <td>${escapeHtml(r.message || "—")}</td>
      </tr>`
      )
      .join("");
  }

  document.getElementById("btn-refresh-rsvp").addEventListener("click", () => {
    loadRsvps();
    showToast("Đã tải lại danh sách RSVP!");
  });

  document.getElementById("btn-export-rsvp-csv").addEventListener("click", () => {
    const header = ["Tên khách", "Số điện thoại", "Nhóm", "Trạng thái", "Số người", "Lời chúc", "Thời gian"];
    const rows = rsvps.map((r) => [
      r.name,
      r.phone || "",
      r.side || "",
      r.attendance === "yes" ? "Sẽ tham dự" : "Từ xa",
      r.guests || 0,
      r.message || "",
      r.createdAt || ""
    ]);
    const csv = "\uFEFF" + [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
    downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8;" }), "danh-sach-rsvp-xac-nhan.csv");
    showToast("Đã xuất file Excel RSVP!");
  });

  /* Stats & Progress Bar */
  function updateStats() {
    const total = guests.length;
    const sent = guests.filter((g) => g.sent).length;
    const pending = total - sent;
    const pct = total > 0 ? Math.round((sent / total) * 100) : 0;
    const attendingPeople = rsvps
      .filter((r) => r.attendance === "yes")
      .reduce((sum, r) => sum + (Number(r.guests) || 1), 0);

    document.getElementById("stat-total-guests").textContent = total;
    document.getElementById("stat-sent-guests").textContent = sent;
    document.getElementById("stat-pending-guests").textContent = pending;
    document.getElementById("stat-rsvp-yes").textContent = attendingPeople;

    document.getElementById("tab-count-total").textContent = total;
    document.getElementById("tab-count-rsvp").textContent = rsvps.length;
    document.getElementById("subtab-count-pending").textContent = pending;
    document.getElementById("subtab-count-sent").textContent = sent;
    document.getElementById("subtab-count-all").textContent = total;

    const progressText = document.getElementById("progress-text");
    const progressFill = document.getElementById("progress-fill");
    if (progressText) {
      progressText.textContent = `Đã gửi ${sent} / ${total} thiệp (${pct}%) · Còn lại ${pending} thiệp chưa gửi`;
    }
    if (progressFill) {
      progressFill.style.width = `${pct}%`;
    }
  }

  /* Main Tabs */
  function switchTab(tabId) {
    document.querySelectorAll(".tab-btn").forEach((b) =>
      b.classList.toggle("is-active", b.dataset.tab === tabId)
    );
    document.querySelectorAll(".tab-panel").forEach((p) =>
      p.classList.toggle("is-active", p.id === tabId)
    );
  }

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  /* Init */
  setStatusSubtab("pending");
  loadRsvps();
  updateStats();
})();

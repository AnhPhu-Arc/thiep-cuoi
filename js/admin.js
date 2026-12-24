/* ==========================================================================
   GUEST LINK GENERATOR & RSVP MANAGER — ANH PHÚ & THẢO NGUYÊN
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

  let guests = loadGuests();
  let rsvps = [];

  /* Toast */
  let toastTimer;
  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("is-shown");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-shown"), 2600);
  }

  /* Default Base URL detection (clean root URL without index.html) */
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
      const baseNormalized = rawBase.endsWith("/") ? rawBase : rawBase.replace(/\/[^/]*\.html$/i, "/") ;
      const targetUrl = isNhaGai ? new URL("nha-gai.html", baseNormalized) : new URL(baseNormalized);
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
      `Vợ chồng em (Anh Phú & Thảo Nguyên) xin gửi tấm thiệp cưới online và trân trọng kính mời ${guest.name} đến chung vui Lễ Thành Hôn & Tiệc Cưới vào Chủ Nhật, ngày 17/01/2027 (09:00 làm lễ, 11:00 đón khách tại Tư gia, thôn Tà Mon, xã Tân Lập, Lâm Đồng).`,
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

  function addGuest({ name, prefix, side, note, cardType }) {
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
      sent: false,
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

  document.getElementById("btn-save-copy-link").addEventListener("click", () => {
    const data = getFormGuest();
    if (!data) return;
    const item = addGuest(data);
    copyText(buildGuestLink(item), `Đã lưu & copy link cho ${item.name}!`);
    clearSingleForm();
  });

  document.getElementById("btn-save-copy-msg").addEventListener("click", () => {
    const data = getFormGuest();
    if (!data) return;
    const item = addGuest(data);
    copyText(buildZaloMessage(item), `Đã lưu & copy tin nhắn Zalo cho ${item.name}!`);
    clearSingleForm();
  });

  document.getElementById("btn-save-only").addEventListener("click", () => {
    const data = getFormGuest();
    if (!data) return;
    const item = addGuest(data);
    showToast(`Đã lưu ${item.name} vào danh sách!`);
    clearSingleForm();
  });

  document.getElementById("btn-preview-live").addEventListener("click", () => {
    const data = getFormGuest();
    if (!data) return;
    window.open(buildGuestLink(data), "_blank", "noopener");
  });

  /* Batch Import */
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

    lines.reverse().forEach((name) => addGuest({ name, cardType, prefix, side, note: "" }));
    document.getElementById("batch-names").value = "";
    showToast(`Đã tạo link & lưu thành công ${lines.length} khách mời!`);
    switchTab("tab-create");
  });

  /* Render Guests Table */
  const searchInput = document.getElementById("search-guests");
  const filterSide = document.getElementById("filter-side");
  const filterStatus = document.getElementById("filter-status");

  [searchInput, filterSide, filterStatus].forEach((el) =>
    el.addEventListener("input", renderGuestsTable)
  );

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderGuestsTable() {
    const tbody = document.getElementById("guests-tbody");
    const q = searchInput.value.trim().toLowerCase();
    const side = filterSide.value;
    const status = filterStatus.value;

    const filtered = guests.filter((g) => {
      if (side !== "all" && g.side !== side) return false;
      if (status === "sent" && !g.sent) return false;
      if (status === "pending" && g.sent) return false;
      if (q && !g.name.toLowerCase().includes(q) && !(g.note || "").toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="empty-state">Chưa có khách mời nào trong danh sách. Hãy nhập tên ở phía trên để tạo link!</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map((g) => {
        const link = buildGuestLink(g);
        return `
        <tr data-id="${g.id}">
          <td>
            <input type="checkbox" class="sent-checkbox" data-act="toggle-sent" ${g.sent ? "checked" : ""} title="Đánh dấu đã gửi" />
          </td>
          <td>
            <strong>${escapeHtml(g.name)}</strong>
            ${g.note ? `<div style="font-size:0.74rem; color:var(--muted);">${escapeHtml(g.note)}</div>` : ""}
          </td>
          <td>
            <span class="badge">${g.cardType === "nha-gai" ? "🌸 Nhà Gái 16/01" : "🔴 Nhà Trai 17/01"}</span>
            <div style="font-size:0.72rem; color:var(--muted); margin-top:3px;">${escapeHtml(g.side)}</div>
          </td>
          <td><a class="link-mini" href="${escapeHtml(link)}" target="_blank" rel="noopener">${escapeHtml(link)}</a></td>
          <td>
            <div class="row-actions">
              <button type="button" class="btn btn-sm btn-primary" data-act="copy-link">Copy Link</button>
              <button type="button" class="btn btn-sm" data-act="copy-msg">Copy Tin Nhắn</button>
              <a href="${escapeHtml(link)}" target="_blank" rel="noopener" class="btn btn-sm">Xem</a>
              <button type="button" class="btn btn-sm btn-danger" data-act="delete">Xóa</button>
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
    if (act === "toggle-sent") {
      guest.sent = btn.checked;
      saveGuests();
    } else if (act === "copy-link") {
      guest.sent = true;
      saveGuests();
      renderGuestsTable();
      copyText(buildGuestLink(guest), `Đã copy link cho ${guest.name} (đã đánh dấu Đã gửi)`);
    } else if (act === "copy-msg") {
      guest.sent = true;
      saveGuests();
      renderGuestsTable();
      copyText(buildZaloMessage(guest), `Đã copy tin nhắn Zalo cho ${guest.name}`);
    } else if (act === "delete") {
      if (confirm(`Xóa "${guest.name}" khỏi danh sách?`)) {
        guests = guests.filter((g) => g.id !== id);
        saveGuests();
        renderGuestsTable();
        showToast("Đã xóa khách mời.");
      }
    }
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
          showToast(`Đã khôi phục ${guests.length} khách mời!`);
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

  document.getElementById("btn-export-guests-csv").addEventListener("click", () => {
    const header = ["Tên khách mời", "Mẫu thiệp", "Lời mời", "Nhóm", "Đã gửi", "Ghi chú", "Link thiệp riêng"];
    const rows = guests.map((g) => [
      g.name,
      g.cardType === "nha-gai" ? "Nhà Gái (16/01/2027)" : "Nhà Trai (17/01/2027)",
      g.prefix,
      g.side,
      g.sent ? "Đã gửi" : "Chưa gửi",
      g.note || "",
      buildGuestLink(g)
    ]);
    const csv = "\uFEFF" + [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
    downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8;" }), "danh-sach-khach-moi.csv");
    showToast("Đã xuất file Excel (CSV)!");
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

  /* Stats */
  function updateStats() {
    const total = guests.length;
    const sent = guests.filter((g) => g.sent).length;
    const pending = total - sent;
    const attendingPeople = rsvps
      .filter((r) => r.attendance === "yes")
      .reduce((sum, r) => sum + (Number(r.guests) || 1), 0);

    document.getElementById("stat-total-guests").textContent = total;
    document.getElementById("stat-sent-guests").textContent = sent;
    document.getElementById("stat-pending-guests").textContent = pending;
    document.getElementById("stat-rsvp-yes").textContent = attendingPeople;
  }

  /* Tabs */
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
  renderGuestsTable();
  loadRsvps();
  updateStats();
})();

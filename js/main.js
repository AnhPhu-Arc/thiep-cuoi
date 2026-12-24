/* ==========================================================================
   MAIN INTERACTIVE SCRIPT — THIỆP CƯỚI ANH PHÚ & THẢO NGUYÊN
   ========================================================================== */
(function () {
  const CFG = window.WEDDING_CONFIG;
  const LOCAL_RSVP_KEY = "wedding_ap_tn_rsvps_v1";

  /* ------------------------------------------------------------------------
     1. PERSONALIZED GUEST GREETING FROM URL (?to=...&p=...&side=...)
     ------------------------------------------------------------------------ */
  const params = new URLSearchParams(window.location.search);
  const guestName = (params.get("to") || params.get("guest") || "").trim();
  const guestPrefix = (params.get("p") || params.get("prefix") || "Trân trọng kính mời").trim();
  const guestSide = (params.get("side") || "").trim();

  function applyGuestPersonalization() {
    const displayName = guestName || "Quý Khách";
    const els = [
      ["curtain-guest-prefix", guestPrefix],
      ["curtain-guest-name", displayName],
      ["hero-guest-prefix", guestPrefix],
      ["hero-guest-name", displayName]
    ];
    els.forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    });

    if (guestName) {
      document.title = `Kính mời ${guestName} — Thiệp Cưới Anh Phú & Thảo Nguyên`;
      const nameInput = document.getElementById("rsvp-name");
      if (nameInput) nameInput.value = guestName;
    }

    if (guestSide) {
      const sideSelect = document.getElementById("rsvp-side");
      if (sideSelect) {
        const match = Array.from(sideSelect.options).find(
          (opt) => opt.value.toLowerCase() === guestSide.toLowerCase()
        );
        if (match) sideSelect.value = match.value;
      }
    }
  }

  /* ------------------------------------------------------------------------
     2. TOAST HELPER
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-shown");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-shown"), 2800);
  }

  /* ------------------------------------------------------------------------
     3. MUSIC ENGINE (Local MP3 priority -> Official YouTube IFrame API "I Do")
     ------------------------------------------------------------------------ */
  const musicFab = document.getElementById("music-fab");
  const musicStatus = document.getElementById("music-status");
  const musicTitle = document.getElementById("music-title");
  const bgAudio = document.getElementById("bg-audio");

  let audioMode = "checking"; // "mp3" | "youtube" | "none"
  let isPlaying = false;
  let wantToPlay = false;
  let ytPlayer = null;
  let ytReady = false;

  if (musicTitle && CFG.music.songTitle) {
    musicTitle.textContent = CFG.music.songTitle;
  }

  function updateMusicUI(playing) {
    isPlaying = playing;
    if (!musicFab) return;
    musicFab.classList.toggle("is-playing", playing);
    if (musicStatus) {
      musicStatus.textContent = playing ? "Đang phát nhạc..." : "Nhấn để phát";
    }
  }

  function loadYouTubeAPI() {
    if (window.YT && window.YT.Player) {
      initYouTubePlayer();
      return;
    }
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (typeof prevCallback === "function") prevCallback();
      initYouTubePlayer();
    };
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    tag.async = true;
    document.head.appendChild(tag);
  }

  function initYouTubePlayer() {
    if (ytPlayer || !CFG.music.youtubeVideoId) return;
    ytPlayer = new window.YT.Player("yt-player", {
      height: "1",
      width: "1",
      videoId: CFG.music.youtubeVideoId,
      playerVars: {
        autoplay: 0,
        controls: 0,
        loop: 1,
        playlist: CFG.music.youtubeVideoId,
        playsinline: 1,
        rel: 0
      },
      events: {
        onReady: function () {
          ytReady = true;
          if (wantToPlay && audioMode === "youtube") {
            try {
              ytPlayer.setVolume(75);
              ytPlayer.playVideo();
            } catch (_) {}
          }
        },
        onStateChange: function (e) {
          if (e.data === window.YT.PlayerState.PLAYING) {
            updateMusicUI(true);
          } else if (e.data === window.YT.PlayerState.PAUSED) {
            updateMusicUI(false);
          } else if (e.data === window.YT.PlayerState.ENDED) {
            try {
              ytPlayer.seekTo(0);
              ytPlayer.playVideo();
            } catch (_) {}
          }
        }
      }
    });
  }

  function initAudioSource() {
    if (CFG.music.localMp3) {
      fetch(CFG.music.localMp3, { method: "HEAD" })
        .then((res) => {
          if (res.ok) {
            audioMode = "mp3";
            bgAudio.src = CFG.music.localMp3;
            bgAudio.volume = 0.75;
            if (wantToPlay) playMusic();
          } else {
            audioMode = "youtube";
            loadYouTubeAPI();
          }
        })
        .catch(() => {
          audioMode = "youtube";
          loadYouTubeAPI();
        });
    } else {
      audioMode = "youtube";
      loadYouTubeAPI();
    }
  }

  function playMusic() {
    wantToPlay = true;
    if (audioMode === "mp3") {
      bgAudio
        .play()
        .then(() => updateMusicUI(true))
        .catch(() => updateMusicUI(false));
    } else if (audioMode === "youtube") {
      if (ytReady && ytPlayer) {
        try {
          ytPlayer.setVolume(75);
          ytPlayer.playVideo();
          updateMusicUI(true);
        } catch (_) {}
      } else {
        loadYouTubeAPI();
        if (musicStatus) musicStatus.textContent = "Đang tải nhạc...";
      }
    }
  }

  function pauseMusic() {
    wantToPlay = false;
    if (audioMode === "mp3") {
      bgAudio.pause();
    } else if (ytReady && ytPlayer) {
      try {
        ytPlayer.pauseVideo();
      } catch (_) {}
    }
    updateMusicUI(false);
  }

  if (musicFab) {
    musicFab.addEventListener("click", () => {
      if (isPlaying || wantToPlay) {
        pauseMusic();
      } else {
        playMusic();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. OPENING CURTAIN INTERACTION
     ------------------------------------------------------------------------ */
  const curtain = document.getElementById("opening-curtain");
  const openCardBtn = document.getElementById("btn-open-card");

  function openInvitation() {
    if (!curtain) return;
    curtain.classList.add("is-opened");
    document.body.classList.remove("curtain-locked");
    playMusic();
  }

  if (openCardBtn) {
    openCardBtn.addEventListener("click", openInvitation);
  }

  /* ------------------------------------------------------------------------
     5. LIVE COUNTDOWN TO 17/01/2027 09:00 (+07:00)
     ------------------------------------------------------------------------ */
  const targetMs = new Date(CFG.event.ceremonyISO).getTime();

  function updateCountdown() {
    const now = Date.now();
    const diff = Math.max(0, targetMs - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    const pad = (n) => String(n).padStart(2, "0");
    const dEl = document.getElementById("cd-days");
    const hEl = document.getElementById("cd-hours");
    const mEl = document.getElementById("cd-mins");
    const sEl = document.getElementById("cd-secs");

    if (dEl) dEl.textContent = days;
    if (hEl) hEl.textContent = pad(hours);
    if (mEl) mEl.textContent = pad(mins);
    if (sEl) sEl.textContent = pad(secs);
  }

  /* ------------------------------------------------------------------------
     6. RENDER JANUARY 2027 CALENDAR (JAN 1 = FRIDAY / T6, WEDDING = 17 CN)
     ------------------------------------------------------------------------ */
  function renderCalendar() {
    const container = document.getElementById("calendar-jan-2027");
    if (!container) return;

    const dows = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
    let html = dows.map((d) => `<div class="cal-dow">${d}</div>`).join("");

    // Jan 1, 2027 is Friday (index 4 in Mon-Sun grid -> 4 empty slots)
    for (let i = 0; i < 4; i++) {
      html += `<div class="cal-day"></div>`;
    }

    for (let day = 1; day <= 31; day++) {
      if (day === 17) {
        html += `
          <div class="cal-day is-wedding-day" title="Ngày cưới 17/01/2027">
            <svg class="heart-svg" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M18 32 C18 32 4 22.8 4 12.6 C4 7.8 7.8 4 12.4 4 C15.1 4 17.1 5.4 18 7.3 C18.9 5.4 20.9 4 23.6 4 C28.2 4 32 7.8 32 12.6 C32 22.8 18 32 18 32 Z" fill="#f7dca3"/>
            </svg>
            <span>17</span>
          </div>`;
      } else {
        html += `<div class="cal-day">${day}</div>`;
      }
    }

    container.innerHTML = html;
  }

  /* ------------------------------------------------------------------------
     7. ADD TO CALENDAR (.ICS DOWNLOAD)
     ------------------------------------------------------------------------ */
  const addCalendarBtn = document.getElementById("btn-add-calendar");
  if (addCalendarBtn) {
    addCalendarBtn.addEventListener("click", () => {
      const icsContent = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Wedding//Anh Phu & Thao Nguyen//VI",
        "BEGIN:VEVENT",
        "DTSTART:20270117T020000Z",
        "DTEND:20270117T070000Z",
        "SUMMARY:Lễ Thành Hôn & Tiệc Cưới — Anh Phú & Thảo Nguyên",
        "DESCRIPTION:09:00 Lễ Thành Hôn | 11:00 Đón khách & Tiệc cưới tại Tư gia. Google Maps: https://maps.app.goo.gl/j5jzBXPAFWyhd1ZU7",
        "LOCATION:Số 310, đường số 10, thôn Tà Mon, xã Tân Lập, Tỉnh Lâm Đồng",
        "END:VEVENT",
        "END:VCALENDAR"
      ].join("\r\n");

      const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Le-Cuoi-Anh-Phu-Thao-Nguyen-17-01-2027.ics";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast("Đã tải sự kiện lịch ngày 17/01/2027!");
    });
  }

  /* ------------------------------------------------------------------------
     8. RENDER LOVE STORY
     ------------------------------------------------------------------------ */
  function renderLoveStory() {
    const container = document.getElementById("love-story-list");
    if (!container) return;
    container.innerHTML = CFG.loveStory
      .map(
        (item) => `
      <article class="story-card reveal">
        <div class="story-photo-wrap">
          <img src="${item.image}" alt="${item.title}" loading="lazy" />
          <span class="story-date-badge">${item.date}</span>
        </div>
        <div class="story-body">
          <h3 class="story-title">${item.title}</h3>
          <p class="story-desc">${item.description}</p>
        </div>
      </article>`
      )
      .join("");
  }

  /* ------------------------------------------------------------------------
     9. RENDER GALLERY & LIGHTBOX
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbCaption = document.getElementById("lightbox-caption");
  const lbCounter = document.getElementById("lightbox-counter");
  let currentSlide = 0;

  function renderGallery() {
    const container = document.getElementById("gallery-grid");
    if (!container) return;

    container.innerHTML = CFG.gallery
      .map(
        (photo, idx) => `
      <div class="gallery-item ${photo.featured ? "is-featured" : ""}" data-index="${idx}" role="button" tabindex="0" aria-label="Xem ảnh ${idx + 1}: ${photo.caption}">
        <img src="${photo.src}" alt="${photo.caption}" loading="lazy" />
      </div>`
      )
      .join("");

    container.querySelectorAll(".gallery-item").forEach((el) => {
      const open = () => openLightbox(Number(el.dataset.index));
      el.addEventListener("click", open);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function updateLightbox() {
    const item = CFG.gallery[currentSlide];
    if (!item || !lbImg) return;
    lbImg.src = item.src;
    lbImg.alt = item.caption;
    if (lbCaption) lbCaption.textContent = item.caption;
    if (lbCounter) lbCounter.textContent = `${currentSlide + 1} / ${CFG.gallery.length}`;
  }

  function openLightbox(index) {
    currentSlide = index;
    updateLightbox();
    if (lightbox) lightbox.classList.add("is-open");
  }

  function closeLightbox() {
    if (lightbox) lightbox.classList.remove("is-open");
  }

  function nextSlide(dir) {
    currentSlide = (currentSlide + dir + CFG.gallery.length) % CFG.gallery.length;
    updateLightbox();
  }

  const lbClose = document.getElementById("lightbox-close");
  const lbPrev = document.getElementById("lightbox-prev");
  const lbNext = document.getElementById("lightbox-next");

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", () => nextSlide(-1));
  if (lbNext) lbNext.addEventListener("click", () => nextSlide(1));

  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    let touchStartX = 0;
    lightbox.addEventListener("touchstart", (e) => {
      touchStartX = e.changedTouches[0].screenX;
    });
    lightbox.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(dx) > 45) nextSlide(dx < 0 ? 1 : -1);
    });
  }

  document.addEventListener("keydown", (e) => {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowRight") nextSlide(1);
    if (e.key === "ArrowLeft") nextSlide(-1);
  });

  /* ------------------------------------------------------------------------
     10. COPY BANK ACCOUNT NUMBER
     ------------------------------------------------------------------------ */
  const copyStkBtn = document.getElementById("btn-copy-stk");
  if (copyStkBtn) {
    copyStkBtn.addEventListener("click", async () => {
      const stk = CFG.bank.accountNumber;
      try {
        await navigator.clipboard.writeText(stk);
        showToast("Đã sao chép STK: " + stk);
      } catch {
        const tmp = document.createElement("input");
        tmp.value = stk;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        document.body.removeChild(tmp);
        showToast("Đã sao chép STK: " + stk);
      }
    });
  }

  /* ------------------------------------------------------------------------
     11. RSVP & WISHES (Google Apps Script + LocalStorage Seamless Fallback)
     ------------------------------------------------------------------------ */
  function getLocalRsvps() {
    try {
      const raw = localStorage.getItem(LOCAL_RSVP_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveLocalRsvp(entry) {
    const list = getLocalRsvps();
    list.unshift(entry);
    try {
      localStorage.setItem(LOCAL_RSVP_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderWishes(items) {
    const listEl = document.getElementById("wishes-list");
    if (!listEl) return;
    const withMsg = items.filter((w) => w.message && w.message.trim().length > 0);
    const display = withMsg.length ? withMsg : CFG.defaultWishes;

    listEl.innerHTML = display
      .map(
        (w) => `
      <div class="wish-item">
        <div class="wish-header">
          <span class="wish-author">${escapeHtml(w.name)}</span>
          <span class="wish-badge">${escapeHtml(w.side || "Khách mời")}</span>
        </div>
        <p class="wish-message">${escapeHtml(w.message)}</p>
      </div>`
      )
      .join("");
  }

  async function loadWishes() {
    const localItems = getLocalRsvps();
    renderWishes([...localItems, ...CFG.defaultWishes]);

    if (CFG.GAS_WEB_APP_URL) {
      try {
        const res = await fetch(`${CFG.GAS_WEB_APP_URL}?action=rsvps`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.items) && data.items.length > 0) {
            renderWishes(data.items);
          }
        }
      } catch (_) {}
    }
  }

  const rsvpForm = document.getElementById("rsvp-form");
  const guestsGroup = document.getElementById("guests-count-group");

  if (rsvpForm) {
    rsvpForm.querySelectorAll('input[name="attendance"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        if (guestsGroup) {
          guestsGroup.style.display = radio.value === "no" && radio.checked ? "none" : "block";
        }
      });
    });

    rsvpForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const feedback = document.getElementById("rsvp-feedback");
      const submitBtn = document.getElementById("rsvp-submit-btn");

      const name = document.getElementById("rsvp-name").value.trim();
      const phone = document.getElementById("rsvp-phone").value.trim();
      const side = document.getElementById("rsvp-side").value;
      const attendance = rsvpForm.querySelector('input[name="attendance"]:checked')?.value || "yes";
      const guests = attendance === "yes" ? Number(document.getElementById("rsvp-guests").value) : 0;
      const message = document.getElementById("rsvp-message").value.trim();

      if (!name) {
        feedback.className = "rsvp-feedback is-error";
        feedback.textContent = "Vui lòng nhập tên của Quý khách trước khi gửi.";
        return;
      }

      const payload = {
        action: "rsvp",
        name,
        phone,
        side,
        attendance,
        guests,
        message,
        invitedAs: guestName || "",
        createdAt: new Date().toISOString()
      };

      submitBtn.disabled = true;
      submitBtn.textContent = "Đang gửi...";

      saveLocalRsvp(payload);

      if (CFG.GAS_WEB_APP_URL) {
        try {
          await fetch(CFG.GAS_WEB_APP_URL, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(payload)
          });
        } catch (_) {}
      }

      renderWishes([...getLocalRsvps(), ...CFG.defaultWishes]);
      feedback.className = "rsvp-feedback is-success";
      feedback.textContent =
        attendance === "yes"
          ? `Cảm ơn ${name}! Gia đình đã ghi nhận xác nhận tham dự (${guests} người). Hẹn gặp bạn vào ngày 17/01/2027!`
          : `Cảm ơn ${name} đã gửi lời chúc phúc ấm áp từ xa đến Anh Phú & Thảo Nguyên!`;

      document.getElementById("rsvp-message").value = "";
      submitBtn.disabled = false;
      submitBtn.innerHTML = "<span>Gửi Xác Nhận &amp; Lời Chúc</span>";
      showToast("Đã gửi xác nhận thành công!");
    });
  }

  /* ------------------------------------------------------------------------
     12. SCROLL REVEAL OBSERVER
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => obs.observe(el));
  }

  /* ------------------------------------------------------------------------
     13. SUBTLE FLOATING GOLDEN SHIMMER CANVAS
     ------------------------------------------------------------------------ */
  function initGoldenShimmer() {
    const canvas = document.getElementById("petal-canvas");
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const particles = Array.from({ length: 28 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2.2 + 0.9,
      vx: (Math.random() - 0.5) * 0.35,
      vy: Math.random() * 0.45 + 0.2,
      alpha: Math.random() * 0.5 + 0.2
    }));

    window.addEventListener("resize", () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    function tick() {
      ctx.clearRect(0, 0, w, h);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y > h + 10) {
          p.y = -10;
          p.x = Math.random() * w;
        }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 216, 161, ${p.alpha})`;
        ctx.fill();
      });
      requestAnimationFrame(tick);
    }
    tick();
  }

  /* ------------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------------ */
  applyGuestPersonalization();
  renderCalendar();
  renderLoveStory();
  renderGallery();
  updateCountdown();
  setInterval(updateCountdown, 1000);
  loadWishes();
  initScrollReveal();
  initAudioSource();
  initGoldenShimmer();
})();

/* ==========================================================================
   MAIN INTERACTIVE SCRIPT — THIỆP CƯỚI ANH PHÚ & THẢO NGUYÊN
   Version 2: Bidirectional Blur-Fade Scroll Motion, Horizontal Love Story
   & Album Spotlight Carousel, Discreet Gift QR Modal
   ========================================================================== */
(function () {
  const CFG = window.WEDDING_CONFIG;
  const LOCAL_RSVP_KEY = CFG.storageKey || "wedding_ap_tn_rsvps_v1";
  const IS_PASTEL = CFG.theme === "pastel-pink";

  /* ------------------------------------------------------------------------
     1. PERSONALIZED GUEST GREETING FROM URL (?to=...&p=...&side=...)
     ------------------------------------------------------------------------ */
  const params = new URLSearchParams(window.location.search);
  const guestName = (params.get("to") || params.get("guest") || "").trim();
  const guestPrefix = (params.get("p") || params.get("prefix") || "Trân trọng kính mời").trim();
  const guestSide = (params.get("side") || "").trim();

  function applyGuestPersonalization() {
    const displayName = guestName || "Quý Khách";
    [
      ["curtain-guest-prefix", guestPrefix],
      ["curtain-guest-name", displayName],
      ["hero-guest-prefix", guestPrefix],
      ["hero-guest-name", displayName]
    ].forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    });

    if (guestName) {
      document.title = IS_PASTEL
        ? `Kính mời ${guestName} — Thiệp Vu Quy Thảo Nguyên & Anh Phú`
        : `Kính mời ${guestName} — Thiệp Cưới Anh Phú & Thảo Nguyên`;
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
    toastTimer = setTimeout(() => el.classList.remove("is-shown"), 2600);
  }

  /* ------------------------------------------------------------------------
     3. ZERO-GAP MUSIC ENGINE (Local MP3 -> Pre-Buffered YouTube IFrame API)
     Pre-buffers muted while on Opening Curtain so clicking "Mở Thiệp"
     unmutes & starts the intro melody IMMEDIATELY with zero silent gap!
     ------------------------------------------------------------------------ */
  const musicFab = document.getElementById("music-fab");
  const musicStatus = document.getElementById("music-status");
  const musicTitle = document.getElementById("music-title");
  const bgAudio = document.getElementById("bg-audio");

  let audioMode = CFG.music.localMp3 ? "mp3" : "youtube";
  let isPlaying = false;
  let wantToPlay = false;
  let userUnlockedAudio = false;
  let ytPlayer = null;
  let ytReady = false;
  let usedFallbackVideo = false;
  let activeStartSeconds = Number(CFG.music.startSeconds ?? 2);

  if (musicTitle && CFG.music.songTitle) {
    musicTitle.textContent = CFG.music.songTitle;
  }

  function updateMusicUI(playing, customStatus) {
    isPlaying = playing;
    if (!musicFab) return;
    musicFab.classList.toggle("is-playing", playing);
    if (musicStatus) {
      musicStatus.textContent = customStatus || (playing ? "Đang phát nhạc..." : "Nhấn để phát");
    }
  }

  function loadYouTubeAPI() {
    if (window.YT && window.YT.Player) {
      initYouTubePlayer();
      return;
    }
    if (document.querySelector('script[src*="youtube.com/iframe_api"]')) return;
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

  function startUnmutedYouTube(restartFromIntro) {
    if (!ytReady || !ytPlayer) return;
    try {
      if (restartFromIntro) {
        ytPlayer.seekTo(activeStartSeconds, true);
      }
      ytPlayer.unMute();
      ytPlayer.setVolume(88);
      ytPlayer.playVideo();
    } catch (_) {}
  }

  function initYouTubePlayer() {
    if (ytPlayer || !CFG.music.youtubeVideoId) return;
    const playerVars = {
      autoplay: 1, // Pre-buffer muted behind the Opening Curtain for instant start!
      mute: 1,
      controls: 0,
      disablekb: 1,
      fs: 0,
      modestbranding: 1,
      playsinline: 1,
      rel: 0,
      start: activeStartSeconds
    };
    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      playerVars.origin = window.location.origin;
    }

    ytPlayer = new window.YT.Player("yt-player", {
      width: "240",
      height: "200",
      videoId: CFG.music.youtubeVideoId,
      playerVars,
      events: {
        onReady: function (e) {
          ytReady = true;
          try {
            // Ensure pre-buffering muted on curtain, or immediately unmute if user already clicked Open
            if (wantToPlay) {
              startUnmutedYouTube(true);
            } else {
              e.target.mute();
              e.target.seekTo(activeStartSeconds, true);
              e.target.playVideo();
            }
          } catch (_) {}
        },
        onStateChange: function (e) {
          const st = e.data;
          if (st === window.YT.PlayerState.PLAYING) {
            if (!wantToPlay) {
              // Still on Opening Curtain: keep muted while pre-buffered ready at intro
              try {
                ytPlayer.mute();
                if (ytPlayer.getCurrentTime && ytPlayer.getCurrentTime() > activeStartSeconds + 1.5) {
                  ytPlayer.pauseVideo();
                  ytPlayer.seekTo(activeStartSeconds, true);
                }
              } catch (_) {}
              return;
            }
            const muted = typeof ytPlayer.isMuted === "function" ? ytPlayer.isMuted() : false;
            if (muted) {
              try {
                ytPlayer.unMute();
                ytPlayer.setVolume(88);
              } catch (_) {}
            }
            updateMusicUI(true);
          } else if (st === window.YT.PlayerState.PAUSED) {
            if (wantToPlay) updateMusicUI(false);
          } else if (st === window.YT.PlayerState.BUFFERING) {
            if (wantToPlay) updateMusicUI(false, "Đang nạp nhạc...");
          } else if (st === window.YT.PlayerState.ENDED) {
            if (wantToPlay) {
              try {
                ytPlayer.seekTo(activeStartSeconds, true);
                ytPlayer.playVideo();
              } catch (_) {}
            }
          }
        },
        onError: function () {
          // Automatic fallback to Đức Phúc x 911 — Em Đồng Ý (I Do) if primary track fails
          if (!usedFallbackVideo && CFG.music.fallbackYoutubeId && ytPlayer) {
            usedFallbackVideo = true;
            activeStartSeconds = Number(CFG.music.fallbackStartSeconds ?? 1);
            if (musicTitle && CFG.music.fallbackTitle) {
              musicTitle.textContent = CFG.music.fallbackTitle;
            }
            try {
              ytPlayer.loadVideoById({
                videoId: CFG.music.fallbackYoutubeId,
                startSeconds: activeStartSeconds
              });
              if (wantToPlay) {
                ytPlayer.unMute();
                ytPlayer.setVolume(88);
              } else {
                ytPlayer.mute();
              }
            } catch (_) {}
          } else {
            updateMusicUI(false, "Nhấn để thử lại");
          }
        }
      }
    });
  }

  function initAudioSource() {
    if (audioMode === "mp3" && CFG.music.localMp3) {
      bgAudio.src = CFG.music.localMp3;
      bgAudio.volume = 0.85;
      bgAudio.load();
    } else {
      audioMode = "youtube";
      loadYouTubeAPI();
    }
  }

  function playMusic(restartFromIntro = false) {
    wantToPlay = true;
    userUnlockedAudio = true;
    if (audioMode === "mp3") {
      if (restartFromIntro && bgAudio.currentTime < 0.5) {
        bgAudio.currentTime = Number(CFG.music.localStartSeconds || 0);
      }
      bgAudio
        .play()
        .then(() => updateMusicUI(true))
        .catch(() => updateMusicUI(false, "Nhấn để bật nhạc"));
    } else {
      if (ytReady && ytPlayer) {
        startUnmutedYouTube(restartFromIntro);
        updateMusicUI(true);
      } else {
        loadYouTubeAPI();
        updateMusicUI(false, "Đang nạp nhạc...");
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
      if (isPlaying || wantToPlay) pauseMusic();
      else playMusic(false);
    });
  }

  // Secondary unlock on first tap/click inside page if browser blocked unmute before YT finished loading
  ["pointerdown", "touchstart"].forEach((evt) => {
    window.addEventListener(
      evt,
      (ev) => {
        if (ev.target && ev.target.closest && ev.target.closest("#music-fab")) return;
        if (wantToPlay && userUnlockedAudio && audioMode === "youtube" && ytReady && ytPlayer) {
          try {
            const st = ytPlayer.getPlayerState ? ytPlayer.getPlayerState() : -1;
            const muted = ytPlayer.isMuted ? ytPlayer.isMuted() : true;
            if (muted || st !== window.YT.PlayerState.PLAYING) {
              ytPlayer.unMute();
              ytPlayer.setVolume(88);
              ytPlayer.playVideo();
            }
          } catch (_) {}
        }
      },
      { passive: true }
    );
  });

  /* ------------------------------------------------------------------------
     4. OPENING CURTAIN & SMART PAUSE-AND-RESUME AUTO-SCROLL
     Glides smoothly down after opening card; pauses while guest scrolls
     manually, views a modal, or types in RSVP, then automatically resumes
     smoothly from the guest's new position!
     ------------------------------------------------------------------------ */
  const curtain = document.getElementById("opening-curtain");
  const openCardBtn = document.getElementById("btn-open-card");

  let autoScrollEnabled = false;
  let autoScrollRunning = false;
  let autoScrollRaf = null;
  let autoScrollResumeTimer = null;
  let autoScrollY = 0;
  let autoScrollLastTs = 0;

  function isTypingInForm() {
    const tag = document.activeElement?.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
  }

  function pauseAutoScrollLoop() {
    autoScrollRunning = false;
    document.documentElement.style.scrollBehavior = "";
    if (autoScrollRaf) {
      cancelAnimationFrame(autoScrollRaf);
      autoScrollRaf = null;
    }
  }

  function runAutoScrollLoop() {
    if (!autoScrollEnabled || autoScrollRunning) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (document.body.classList.contains("modal-locked") || isTypingInForm()) return;

    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const currentY = window.scrollY || window.pageYOffset || 0;
    if (currentY >= maxScroll - 2) return;

    autoScrollRunning = true;
    autoScrollY = currentY;
    autoScrollLastTs = 0;
    document.documentElement.style.scrollBehavior = "auto";

    const speedPxPerSec = 48; // Gentle, romantic reading pace

    function step(ts) {
      if (!autoScrollRunning || !autoScrollEnabled) return;
      if (document.body.classList.contains("modal-locked") || isTypingInForm()) {
        pauseAutoScrollLoop();
        return;
      }
      if (!autoScrollLastTs) autoScrollLastTs = ts;
      const dt = Math.min((ts - autoScrollLastTs) / 1000, 0.05);
      autoScrollLastTs = ts;

      const maxY = document.documentElement.scrollHeight - window.innerHeight;
      if (autoScrollY >= maxY - 2) {
        pauseAutoScrollLoop();
        return;
      }

      autoScrollY = Math.min(maxY, autoScrollY + speedPxPerSec * dt);
      window.scrollTo(0, autoScrollY);

      autoScrollRaf = requestAnimationFrame(step);
    }

    autoScrollRaf = requestAnimationFrame(step);
  }

  function scheduleAutoScrollResume(delayMs = 1500) {
    if (!autoScrollEnabled) return;
    pauseAutoScrollLoop();
    clearTimeout(autoScrollResumeTimer);
    autoScrollResumeTimer = setTimeout(() => {
      runAutoScrollLoop();
    }, delayMs);
  }

  function startAutoScroll() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    autoScrollEnabled = true;
    scheduleAutoScrollResume(1800);
  }

  // Pause while user scrolls/touches manually, then seamlessly resume from the new position!
  ["wheel", "touchstart", "touchmove", "keydown"].forEach((evt) => {
    window.addEventListener(
      evt,
      () => {
        if (!autoScrollEnabled) return;
        scheduleAutoScrollResume(1400);
      },
      { passive: true }
    );
  });

  window.addEventListener(
    "scroll",
    () => {
      if (!autoScrollEnabled) return;
      const currentY = window.scrollY || window.pageYOffset || 0;
      if (autoScrollRunning && Math.abs(currentY - autoScrollY) <= 6) return;
      scheduleAutoScrollResume(1200);
    },
    { passive: true }
  );

  // Resume smoothly when user finishes typing in RSVP form
  document.addEventListener("focusout", (ev) => {
    const tag = ev.target?.tagName;
    if (autoScrollEnabled && (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT")) {
      scheduleAutoScrollResume(1600);
    }
  });

  if (openCardBtn) {
    openCardBtn.addEventListener("click", () => {
      if (curtain) curtain.classList.add("is-opened");
      document.body.classList.remove("curtain-locked");
      playMusic(true);
      startAutoScroll();
    });
  }

  /* ------------------------------------------------------------------------
     5. LIVE COUNTDOWN TO 17/01/2027 09:00 (+07:00)
     ------------------------------------------------------------------------ */
  const targetMs = new Date(CFG.event.ceremonyISO).getTime();

  function updateCountdown() {
    const diff = Math.max(0, targetMs - Date.now());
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
     6. RENDER JANUARY 2027 CALENDAR
     ------------------------------------------------------------------------ */
  function renderCalendar() {
    const container = document.getElementById("calendar-jan-2027");
    if (!container) return;

    const dows = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
    let html = dows.map((d) => `<div class="cal-dow">${d}</div>`).join("");
    for (let i = 0; i < 4; i++) html += `<div class="cal-day"></div>`;

    const weddingDay = Number(CFG.event.day) || 17;
    const heartFill = IS_PASTEL ? "#d26d85" : "#f7dca3";

    for (let day = 1; day <= 31; day++) {
      if (day === weddingDay) {
        html += `
          <div class="cal-day is-wedding-day" title="Ngày cưới ${weddingDay}/01/2027">
            <svg class="heart-svg" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M18 32 C18 32 4 22.8 4 12.6 C4 7.8 7.8 4 12.4 4 C15.1 4 17.1 5.4 18 7.3 C18.9 5.4 20.9 4 23.6 4 C28.2 4 32 7.8 32 12.6 C32 22.8 18 32 18 32 Z" fill="${heartFill}"/>
            </svg>
            <span>${weddingDay}</span>
          </div>`;
      } else {
        html += `<div class="cal-day">${day}</div>`;
      }
    }
    container.innerHTML = html;
  }

  /* ------------------------------------------------------------------------
     7. ADD TO CALENDAR (.ICS)
     ------------------------------------------------------------------------ */
  const addCalendarBtn = document.getElementById("btn-add-calendar");
  if (addCalendarBtn) {
    addCalendarBtn.addEventListener("click", () => {
      const ev = CFG.event;
      const dayStr = String(ev.day || "17").padStart(2, "0");
      const icsContent = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Wedding//Anh Phu & Thao Nguyen//VI",
        "BEGIN:VEVENT",
        `DTSTART:${ev.icsStartUTC || "20270117T020000Z"}`,
        `DTEND:${ev.icsEndUTC || "20270117T070000Z"}`,
        `SUMMARY:${ev.icsSummary || "Lễ Tân Hôn & Tiệc Cưới — Anh Phú & Thảo Nguyên"}`,
        `DESCRIPTION:${ev.icsDescription || "09:00 Lễ Tân Hôn | 11:00 Đón khách & Tiệc cưới tại Tư gia. Google Maps: https://maps.app.goo.gl/j5jzBXPAFWyhd1ZU7"}`,
        `LOCATION:${ev.venueAddress}`,
        "END:VEVENT",
        "END:VCALENDAR"
      ].join("\r\n");

      const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = ev.icsFilename || "Le-Cuoi-Anh-Phu-Thao-Nguyen-17-01-2027.ics";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(`Đã tải sự kiện lịch ngày ${dayStr}/01/2027!`);
    });
  }

  /* ------------------------------------------------------------------------
     8. COMPACT HORIZONTAL LOVE STORY TIMELINE + CAROUSEL
     ------------------------------------------------------------------------ */
  const storyNavBar = document.getElementById("story-nav-bar");
  const storyTrack = document.getElementById("love-story-track");
  const storyCounter = document.getElementById("story-counter");
  let activeStoryIdx = 0;

  function renderLoveStory() {
    if (!storyNavBar || !storyTrack) return;
    const years = ["2016", "2023", "2024", "2026"];

    storyNavBar.innerHTML = CFG.loveStory
      .map(
        (_, i) =>
          `<button type="button" class="story-year-btn ${i === 0 ? "is-active" : ""}" data-story-idx="${i}">${years[i] || i + 1}</button>`
      )
      .join("");

    storyTrack.innerHTML = CFG.loveStory
      .map(
        (item, i) => `
      <article class="story-slide" data-slide-idx="${i}">
        <div class="story-photo-wrap">
          <img src="${item.image}" class="photo-kenburns" alt="${item.title}" loading="lazy" />
          <span class="story-date-badge">${item.date}</span>
        </div>
        <div class="story-body">
          <span class="story-step-num">Chương 0${i + 1}</span>
          <h3 class="story-title">${item.title}</h3>
          <p class="story-desc">${item.description}</p>
        </div>
      </article>`
      )
      .join("");

    storyNavBar.querySelectorAll(".story-year-btn").forEach((btn) => {
      btn.addEventListener("click", () => goToStory(Number(btn.dataset.storyIdx)));
    });

    document.getElementById("story-prev")?.addEventListener("click", () => {
      goToStory((activeStoryIdx - 1 + CFG.loveStory.length) % CFG.loveStory.length);
    });
    document.getElementById("story-next")?.addEventListener("click", () => {
      goToStory((activeStoryIdx + 1) % CFG.loveStory.length);
    });

    let scrollDebounce;
    storyTrack.addEventListener("scroll", () => {
      clearTimeout(scrollDebounce);
      scrollDebounce = setTimeout(() => {
        const slideW = storyTrack.clientWidth || 1;
        const idx = Math.round(storyTrack.scrollLeft / slideW);
        setStoryActiveUI(Math.max(0, Math.min(CFG.loveStory.length - 1, idx)));
      }, 60);
    });
  }

  function setStoryActiveUI(idx) {
    activeStoryIdx = idx;
    storyNavBar?.querySelectorAll(".story-year-btn").forEach((b, i) => {
      b.classList.toggle("is-active", i === idx);
    });
    if (storyCounter) {
      storyCounter.textContent = `${idx + 1} / ${CFG.loveStory.length} · Vuốt ngang để xem`;
    }
  }

  function goToStory(idx) {
    setStoryActiveUI(idx);
    if (!storyTrack) return;
    const slide = storyTrack.children[idx];
    if (slide) {
      storyTrack.scrollTo({ left: slide.offsetLeft, behavior: "smooth" });
    }
  }

  /* ------------------------------------------------------------------------
     9. COMPACT HORIZONTAL ALBUM (LIVE KEN BURNS SPOTLIGHT + STRIP + LIGHTBOX)
     ------------------------------------------------------------------------ */
  const stageImg = document.getElementById("album-stage-img");
  const stageCaption = document.getElementById("album-stage-caption");
  const stageCount = document.getElementById("album-stage-count");
  const stageBox = document.getElementById("album-stage");
  const galleryStrip = document.getElementById("gallery-strip");

  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbCaption = document.getElementById("lightbox-caption");
  const lbCounter = document.getElementById("lightbox-counter");

  let activeAlbumIdx = 0;
  let currentSlide = 0;
  let albumAutoTimer = null;

  function renderGallery() {
    if (!galleryStrip) return;
    galleryStrip.innerHTML = CFG.gallery
      .map(
        (photo, idx) => `
      <button type="button" class="gallery-thumb ${idx === 0 ? "is-active" : ""}" data-index="${idx}" aria-label="Xem ảnh ${idx + 1}: ${photo.caption}">
        <img src="${photo.src}" alt="${photo.caption}" loading="lazy" />
      </button>`
      )
      .join("");

    galleryStrip.querySelectorAll(".gallery-thumb").forEach((el) => {
      el.addEventListener("click", () => {
        setStagePhoto(Number(el.dataset.index), true);
        resetAlbumAutoplay();
      });
    });

    setStagePhoto(0, false);

    document.getElementById("stage-prev")?.addEventListener("click", (e) => {
      e.stopPropagation();
      setStagePhoto((activeAlbumIdx - 1 + CFG.gallery.length) % CFG.gallery.length, true);
      resetAlbumAutoplay();
    });

    document.getElementById("stage-next")?.addEventListener("click", (e) => {
      e.stopPropagation();
      setStagePhoto((activeAlbumIdx + 1) % CFG.gallery.length, true);
      resetAlbumAutoplay();
    });

    if (stageBox) {
      stageBox.addEventListener("click", () => openLightbox(activeAlbumIdx));
      stageBox.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(activeAlbumIdx);
        }
      });
    }

    resetAlbumAutoplay();
  }

  function setStagePhoto(idx, scrollStrip) {
    activeAlbumIdx = idx;
    const item = CFG.gallery[idx];
    if (!item || !stageImg) return;

    stageImg.classList.add("is-switching");
    setTimeout(() => {
      stageImg.src = item.src;
      stageImg.alt = item.caption;
      stageImg.classList.remove("is-switching");
    }, 180);

    if (stageCaption) stageCaption.textContent = item.caption;
    if (stageCount) stageCount.textContent = `${idx + 1} / ${CFG.gallery.length}`;

    galleryStrip?.querySelectorAll(".gallery-thumb").forEach((thumb, i) => {
      const active = i === idx;
      thumb.classList.toggle("is-active", active);
      if (active && scrollStrip) {
        thumb.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    });
  }

  function resetAlbumAutoplay() {
    clearInterval(albumAutoTimer);
    albumAutoTimer = setInterval(() => {
      if (lightbox && lightbox.classList.contains("is-open")) return;
      setStagePhoto((activeAlbumIdx + 1) % CFG.gallery.length, false);
    }, 4500);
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
    document.body.classList.add("modal-locked");
  }

  function closeLightbox() {
    if (lightbox) lightbox.classList.remove("is-open");
    document.body.classList.remove("modal-locked");
    scheduleAutoScrollResume(1400);
  }

  function nextSlide(dir) {
    currentSlide = (currentSlide + dir + CFG.gallery.length) % CFG.gallery.length;
    updateLightbox();
  }

  document.getElementById("lightbox-close")?.addEventListener("click", closeLightbox);
  document.getElementById("lightbox-prev")?.addEventListener("click", () => nextSlide(-1));
  document.getElementById("lightbox-next")?.addEventListener("click", () => nextSlide(1));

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

  /* ------------------------------------------------------------------------
     10. DISCREET GIFT QR MODAL & COPY STK
     ------------------------------------------------------------------------ */
  const giftModal = document.getElementById("gift-modal");

  function openGiftModal() {
    if (!giftModal) return;
    giftModal.classList.add("is-open");
    document.body.classList.add("modal-locked");
  }

  function closeGiftModal() {
    if (!giftModal) return;
    giftModal.classList.remove("is-open");
    document.body.classList.remove("modal-locked");
    scheduleAutoScrollResume(1400);
  }

  document.getElementById("btn-open-gift-modal")?.addEventListener("click", openGiftModal);
  document.getElementById("gift-modal-close")?.addEventListener("click", closeGiftModal);

  if (giftModal) {
    giftModal.addEventListener("click", (e) => {
      if (e.target === giftModal) closeGiftModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (giftModal?.classList.contains("is-open")) closeGiftModal();
      if (lightbox?.classList.contains("is-open")) closeLightbox();
    }
    if (lightbox?.classList.contains("is-open")) {
      if (e.key === "ArrowRight") nextSlide(1);
      if (e.key === "ArrowLeft") nextSlide(-1);
    }
  });

  const copyStkBtn = document.getElementById("btn-copy-stk");
  if (copyStkBtn) {
    copyStkBtn.addEventListener("click", async () => {
      const stk = CFG.bank.accountNumber;
      try {
        await navigator.clipboard.writeText(stk);
      } catch {
        const tmp = document.createElement("input");
        tmp.value = stk;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        document.body.removeChild(tmp);
      }
      showToast("Đã sao chép STK: " + stk);
    });
  }

  /* ------------------------------------------------------------------------
     11. RSVP & WISHES (Google Apps Script + LocalStorage)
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
    renderWishes([...getLocalRsvps(), ...CFG.defaultWishes]);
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
      const dayLabel = `${String(CFG.event.day || "17").padStart(2, "0")}/${CFG.event.month || "01"}/${CFG.event.year || "2027"}`;
      feedback.className = "rsvp-feedback is-success";
      feedback.textContent =
        attendance === "yes"
          ? `Cảm ơn ${name}! Gia đình đã ghi nhận xác nhận tham dự (${guests} người). Hẹn gặp bạn vào ngày ${dayLabel}!`
          : `Cảm ơn ${name} đã gửi lời chúc phúc ấm áp từ xa đến ${IS_PASTEL ? "Thảo Nguyên & Anh Phú" : "Anh Phú & Thảo Nguyên"}!`;

      document.getElementById("rsvp-message").value = "";
      submitBtn.disabled = false;
      submitBtn.innerHTML = "<span>Gửi Xác Nhận &amp; Lời Chúc</span>";
      showToast("Đã gửi xác nhận thành công!");
    });
  }

  /* ------------------------------------------------------------------------
     12. BIDIRECTIONAL BLUR-TO-SHARP SCROLL ANIMATION OBSERVER
     Triggers smoothly EVERY time user scrolls down or up!
     ------------------------------------------------------------------------ */
  function initBidirectionalMotion() {
    const els = document.querySelectorAll(".anim-text, .anim-display, .anim-photo");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-inview"));
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-inview");
          } else {
            entry.target.classList.remove("is-inview");
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -30px 0px"
      }
    );

    els.forEach((el) => obs.observe(el));
  }

  /* ------------------------------------------------------------------------
     13. RICH ATMOSPHERIC PARTICLES:
     - Groom Card (Crimson Luxury): Abundant drifting winter snowflakes + soft snow bokeh
     - Bride Card (Pastel Pink): Abundant falling cherry blossoms, petals & spring leaves
     ------------------------------------------------------------------------ */
  function initGoldenShimmer() {
    const canvas = document.getElementById("petal-canvas");
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    function drawSnowflakeCrystal(x, y, r, rot, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = `rgba(255, 250, 244, ${alpha})`;
      ctx.lineWidth = Math.max(0.8, r * 0.16);
      ctx.lineCap = "round";
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r);
        ctx.moveTo(0, -r * 0.56);
        ctx.lineTo(r * 0.28, -r * 0.8);
        ctx.moveTo(0, -r * 0.56);
        ctx.lineTo(-r * 0.28, -r * 0.8);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawSakuraFlower(x, y, r, rot, alpha, color) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      for (let i = 0; i < 5; i++) {
        ctx.rotate((Math.PI * 2) / 5);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-r * 0.45, -r * 0.42, -r * 0.4, -r * 1.05, 0, -r * 0.85);
        ctx.bezierCurveTo(r * 0.4, -r * 1.05, r * 0.45, -r * 0.42, 0, 0);
        ctx.fillStyle = color;
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
      ctx.fillStyle = "#d96c87";
      ctx.fill();
      ctx.restore();
    }

    function drawSakuraPetal(x, y, r, rot, flip, alpha, color) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(flip)));
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(0, r * 0.85);
      ctx.bezierCurveTo(-r * 0.72, r * 0.25, -r * 0.62, -r * 0.85, 0, -r * 0.62);
      ctx.bezierCurveTo(r * 0.62, -r * 0.85, r * 0.72, r * 0.25, 0, r * 0.85);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.restore();
    }

    function drawSpringLeaf(x, y, r, rot, flip, alpha, color) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(flip)));
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(-r, 0);
      ctx.quadraticCurveTo(0, -r * 0.62, r, 0);
      ctx.quadraticCurveTo(0, r * 0.62, -r, 0);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, 0);
      ctx.lineTo(r * 0.85, 0);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 0.7;
      ctx.stroke();
      ctx.restore();
    }

    const sakuraColors = ["#f9c6d6", "#f2a6be", "#fbd9e4", "#ea8da9", "#ffe5ee"];
    const leafColors = ["#98ba95", "#7ea97e", "#b2cca8", "#8eb393"];

    const count = IS_PASTEL ? 86 : 92;
    const particles = Array.from({ length: count }, (_, idx) => {
      // Bias ~62% of particles slightly toward the outer margins on wide screens so the surroundings feel rich & magical
      const placeInMargin = w > 680 && idx % 5 !== 0;
      let startX = Math.random() * w;
      if (placeInMargin) {
        const marginW = Math.max(40, (w - 620) / 2);
        startX = Math.random() < 0.5 ? Math.random() * (marginW + 50) : w - Math.random() * (marginW + 50);
      }

      if (IS_PASTEL) {
        const roll = Math.random();
        const kind = roll < 0.28 ? "flower" : roll < 0.74 ? "petal" : "leaf";
        return {
          kind,
          x: startX,
          y: Math.random() * h,
          r: kind === "flower" ? Math.random() * 5.5 + 5.5 : kind === "leaf" ? Math.random() * 5 + 5.5 : Math.random() * 4.2 + 4.2,
          vy: Math.random() * 0.85 + 0.42,
          vx: (Math.random() - 0.35) * 0.55,
          swayAmp: Math.random() * 0.75 + 0.3,
          swaySpeed: Math.random() * 0.02 + 0.01,
          phase: Math.random() * Math.PI * 2,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.028,
          flip: Math.random() * Math.PI * 2,
          vflip: Math.random() * 0.035 + 0.015,
          alpha: Math.random() * 0.38 + 0.42,
          color: kind === "leaf"
            ? leafColors[Math.floor(Math.random() * leafColors.length)]
            : sakuraColors[Math.floor(Math.random() * sakuraColors.length)]
        };
      } else {
        const isCrystal = Math.random() < 0.32;
        return {
          kind: isCrystal ? "crystal" : "flake",
          x: startX,
          y: Math.random() * h,
          r: isCrystal ? Math.random() * 4.5 + 4.2 : Math.random() * 3.1 + 1.2,
          vy: Math.random() * 0.95 + 0.38,
          vx: (Math.random() - 0.5) * 0.35,
          swayAmp: Math.random() * 0.65 + 0.25,
          swaySpeed: Math.random() * 0.018 + 0.008,
          phase: Math.random() * Math.PI * 2,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.018,
          alpha: isCrystal ? Math.random() * 0.36 + 0.38 : Math.random() * 0.48 + 0.32,
          warm: Math.random() < 0.25
        };
      }
    });

    let frameTick = 0;
    function tick() {
      frameTick++;
      ctx.clearRect(0, 0, w, h);

      particles.forEach((p) => {
        p.y += p.vy;
        p.x += p.vx + Math.sin(frameTick * p.swaySpeed + p.phase) * p.swayAmp;
        p.rot += p.vrot;
        if (p.vflip) p.flip += p.vflip;

        if (p.y > h + 20) {
          p.y = -20;
          p.x = Math.random() * w;
        }
        if (p.x < -24) p.x = w + 24;
        if (p.x > w + 24) p.x = -24;

        if (IS_PASTEL) {
          if (p.kind === "flower") {
            drawSakuraFlower(p.x, p.y, p.r, p.rot, p.alpha, p.color);
          } else if (p.kind === "leaf") {
            drawSpringLeaf(p.x, p.y, p.r, p.rot, p.flip, p.alpha, p.color);
          } else {
            drawSakuraPetal(p.x, p.y, p.r, p.rot, p.flip, p.alpha, p.color);
          }
        } else {
          if (p.kind === "crystal") {
            drawSnowflakeCrystal(p.x, p.y, p.r, p.rot, p.alpha);
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 1.4);
            if (p.warm) {
              grad.addColorStop(0, `rgba(255, 240, 206, ${p.alpha})`);
              grad.addColorStop(1, "rgba(255, 240, 206, 0)");
            } else {
              grad.addColorStop(0, `rgba(255, 255, 255, ${p.alpha})`);
              grad.addColorStop(1, "rgba(255, 255, 255, 0)");
            }
            ctx.fillStyle = grad;
            ctx.fill();
          }
        }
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
  initBidirectionalMotion();
  initAudioSource();
  initGoldenShimmer();
})();

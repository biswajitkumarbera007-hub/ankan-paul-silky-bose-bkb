(() => {
  'use strict';

  const EN_WEEKDAYS = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  const EN_SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const EN_MONTHS = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  const EN_SHORT_MONTHS = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];

  function pad2(num) {
    return String(Math.max(0, Math.floor(num))).padStart(2, '0');
  }

  const EXT_CONFIG = window.CLIENT_CONFIG || {};
  const EXT_COUPLE = EXT_CONFIG.couple || {};
  const EXT_WEDDING = EXT_CONFIG.wedding || {};
  const EXT_ENTRANCE = EXT_CONFIG.entrance || {};
  const EXT_MUSIC = EXT_CONFIG.music || {};

  function parseDateParts(isoDate) {
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const countdownTime = EXT_WEDDING.countdownTime || '19:00:00+05:30';
    return {
      weekday: EN_WEEKDAYS[dt.getDay()].toUpperCase(),
      day: String(d),
      monthYear: `${EN_MONTHS[m - 1]} ${y}`,
      fullLabel: `${d} ${EN_MONTHS[m - 1]} ${y}`,
      shortLabel: `${EN_SHORT_WEEKDAYS[dt.getDay()]}, ${d} ${EN_SHORT_MONTHS[m - 1]} ${y}`,
      targetTimestamp: new Date(`${isoDate}T${countdownTime}`).getTime(),
    };
  }

  const DEFAULT_CONFIG = {
    groomName: EXT_COUPLE.groomName || 'Ankan Paul',
    brideName: EXT_COUPLE.brideName || 'Silky Bose',
    groomParents: EXT_COUPLE.groomParents || 'Late Mr. Ramendra Narayan Paul & Mrs. Namita Paul',
    brideParents: EXT_COUPLE.brideParents || 'Mr. Shyamal Kr. Bose & Mrs. Srabani Bose',
    groomPhoto: EXT_COUPLE.groomPhoto || 'assets/groom.jpg',
    bridePhoto: EXT_COUPLE.bridePhoto || 'assets/bride.jpg',
    coupleQuote:
      EXT_COUPLE.coupleQuote ||
      '“Two hearts, one beautiful journey — tied with a sacred thread and a garland of jasmine.”',
    pageTitle: EXT_COUPLE.pageTitle || '',
    metaDescription: EXT_COUPLE.metaDescription || '',
    weddingDate: EXT_WEDDING.date || '2027-02-22',
    mainVenue: EXT_WEDDING.mainVenue || 'JN Palace, Ghatsila',
    hashtag: EXT_COUPLE.hashtag || '#ForeverTogether',
    topMantra: EXT_ENTRANCE.topMantra || '|| SHRI GANESHAYA NAMAH ||',
    leftDoorWord: EXT_ENTRANCE.leftDoorWord || 'SHUBH',
    rightDoorWord: EXT_ENTRANCE.rightDoorWord || 'BIBAHO',
    tapLabel: EXT_ENTRANCE.tapLabel || 'Tap to Open',
    eyebrow: EXT_ENTRANCE.eyebrow || 'THE WEDDING INVITATION OF',
    footerThanks: EXT_WEDDING.footerThanks || '“Thank You for Being Part of Our Celebration”',
    footerPrimaryLabel: EXT_WEDDING.footerPrimaryLabel || 'Wedding',
    footerSecondaryLine:
      EXT_WEDDING.footerSecondaryLine ?? 'Wed, 24 Feb 2027 • Reception • Pride Plaza, Kolkata',
    footerBrand: EXT_WEDDING.footerBrand || '✦ Wedding & Reception Invitation ✦',
  };

  const STORAGE_KEY = 'bengali_invite_config_en_v3';
  let stateConfig = { ...DEFAULT_CONFIG };

  const DEFAULT_GALLERY_PHOTOS = [
    { src: 'assets/moment-4.jpg', caption: 'Pure Joy — Hand in Hand Forever' },
    { src: 'assets/moment-2.jpg', caption: 'The Promise — Under the Floral Arch' },
    { src: 'assets/moment-3.jpg', caption: 'Golden Glow — Smiling Under the Lights' },
    { src: 'assets/moment-1.jpg', caption: 'Quiet Moments — Together Beneath the Canopy' },
  ];
  const GALLERY_PHOTOS =
    Array.isArray(EXT_CONFIG.galleryPhotos) && EXT_CONFIG.galleryPhotos.length
      ? EXT_CONFIG.galleryPhotos
      : DEFAULT_GALLERY_PHOTOS;

  const DEFAULT_CEREMONIES = [
    {
      id: 'bibaho',
      title: 'Wedding',
      rsvpLabel: 'Wedding (22 Feb)',
      desc: 'Shubho Drishti, Mala Badal, and Saat Paak under the floral Chadnatola mandap.',
      date: '22 February 2027',
      time: '7:00 PM',
      venue: 'JN Palace, Ghatsila',
      mapQuery: 'JN Palace, Ghatsila',
      calStart: '20270222T190000',
      calEnd: '20270223T010000',
      usesMainDate: true,
      defaultChecked: true,
    },
    {
      id: 'boubhat',
      title: 'Reception',
      rsvpLabel: 'Reception (24 Feb)',
      desc: 'An elegant evening to greet the newlyweds and share a festive Boubhat feast.',
      date: '24 February 2027',
      time: '7:00 PM',
      venue: 'Pride Plaza, Kolkata',
      mapQuery: 'Pride Plaza Hotel, Kolkata',
      calStart: '20270224T190000',
      calEnd: '20270224T230000',
      defaultChecked: false,
    },
  ];
  const CEREMONIES =
    Array.isArray(EXT_CONFIG.events) && EXT_CONFIG.events.length
      ? EXT_CONFIG.events
      : DEFAULT_CEREMONIES;

  // ---------------------------------------------------------------------------
  // 1. BACKGROUND WEDDING SONG (STARTS AT CONFIGURED SECOND & LOOPS)
  // ---------------------------------------------------------------------------
  const SONG_START_SEC =
    typeof EXT_MUSIC.startAtSeconds === 'number' && Number.isFinite(EXT_MUSIC.startAtSeconds)
      ? Math.max(0, EXT_MUSIC.startAtSeconds)
      : 10;

  class BengaliWeddingAudio {
    constructor() {
      const songSrc = EXT_MUSIC.src || 'assets/wedding-song.mp3';
      this.audio = document.getElementById('bg-wedding-audio') || new Audio(songSrc);
      if (this.audio.getAttribute('src') !== songSrc) {
        this.audio.src = songSrc;
      }
      this.audio.preload = 'auto';
      this.audio.volume = 0;
      this.targetVolume =
        typeof EXT_MUSIC.volume === 'number' && Number.isFinite(EXT_MUSIC.volume)
          ? Math.max(0, Math.min(1, EXT_MUSIC.volume))
          : 0.85;
      this.isPlaying = false;
      this.needsStartSeek = true;
      this.fadeRaf = null;

      this.seekToStartOffset = this.seekToStartOffset.bind(this);
      this.audio.addEventListener('loadedmetadata', () => {
        if (this.needsStartSeek) this.seekToStartOffset();
      });
      this.audio.addEventListener('canplay', () => {
        if (this.needsStartSeek) this.seekToStartOffset();
      });
      this.audio.addEventListener('ended', () => {
        this.needsStartSeek = true;
        try {
          this.audio.currentTime = SONG_START_SEC;
          this.needsStartSeek = false;
        } catch {
          // Will seek once metadata is ready
        }
        if (this.isPlaying) {
          this.audio.play().catch(() => {});
        }
      });
    }

    seekToStartOffset() {
      if (!this.audio) return;
      if (this.audio.readyState >= 1) {
        try {
          if (this.audio.currentTime < SONG_START_SEC - 0.15) {
            this.audio.currentTime = SONG_START_SEC;
          }
          this.needsStartSeek = false;
        } catch {
          // Ignore seek errors while loading
        }
      }
    }

    fadeTo(targetVol, durationMs, onComplete) {
      if (this.fadeRaf) {
        cancelAnimationFrame(this.fadeRaf);
        this.fadeRaf = null;
      }
      const startVol = this.audio.volume;
      const startTime = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - startTime) / Math.max(1, durationMs));
        this.audio.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * t));
        if (t < 1) {
          this.fadeRaf = requestAnimationFrame(step);
        } else {
          this.fadeRaf = null;
          if (onComplete) onComplete();
        }
      };
      this.fadeRaf = requestAnimationFrame(step);
    }

    start() {
      if (this.isPlaying || !this.audio) return;
      this.isPlaying = true;
      if (this.needsStartSeek || this.audio.currentTime < SONG_START_SEC - 0.15) {
        this.seekToStartOffset();
      }
      this.fadeTo(this.targetVolume, 850);
      const playPromise = this.audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (this.needsStartSeek || this.audio.currentTime < SONG_START_SEC - 0.15) {
              this.seekToStartOffset();
            }
          })
          .catch(() => {
            this.isPlaying = false;
            updateAudioBtnUI(false);
          });
      }
      updateAudioBtnUI(true);
    }

    stop(resetTrack = false) {
      this.isPlaying = false;
      updateAudioBtnUI(false);
      if (!this.audio) return;
      this.fadeTo(0, 320, () => {
        if (!this.isPlaying) {
          this.audio.pause();
          if (resetTrack) {
            this.needsStartSeek = true;
            try {
              this.audio.currentTime = SONG_START_SEC;
              this.needsStartSeek = false;
            } catch {
              // Deferred seek
            }
          }
        }
      });
    }

    toggle() {
      if (this.isPlaying) {
        this.stop(false);
      } else {
        this.start();
      }
    }
  }

  const audioEngine = new BengaliWeddingAudio();
  const audioBtn = document.getElementById('audio-toggle-btn');

  function updateAudioBtnUI(playing) {
    audioBtn.classList.toggle('is-muted', !playing);
    audioBtn.setAttribute('aria-pressed', String(playing));
    audioBtn.title = playing ? 'Pause background music' : 'Play background music';
  }

  audioBtn.addEventListener('click', () => audioEngine.toggle());

  // ---------------------------------------------------------------------------
  // 2. HERO DOORS OPEN / CLOSE & LIVE MANDAP ANIMATION (SWAY + FIRE + SMOKE)
  // ---------------------------------------------------------------------------
  const heroStage = document.getElementById('hero-section');
  const doorOverlay = document.getElementById('door-overlay');
  const scrollDownBtn = document.getElementById('scroll-down-btn');
  const backBtn = document.getElementById('back-btn');
  const heroImg = document.getElementById('hero-mandap-img');
  const heroLiveCanvas = document.getElementById('hero-live-canvas');
  const heroCtx = heroLiveCanvas ? heroLiveCanvas.getContext('2d') : null;
  let doorsOpened = false;
  let doorOpenedAt = 0;
  let doorTextTimer = null;

  function initHeroLiveScene() {
    if (!heroLiveCanvas || !heroCtx || !heroImg) return;

    const coupleFlowersImg = new Image();
    coupleFlowersImg.src = 'assets/couple-flowers.png';
    const coupleSindoorImg = new Image();
    coupleSindoorImg.src = 'assets/couple-sindoor.png';
    const homKundImg = new Image();
    homKundImg.src = 'assets/hom-kund-base.png';

    const smokePuffs = Array.from({ length: 22 }, (_, i) => ({
      age: i / 22,
      speed: 0.13 + Math.random() * 0.05,
      driftPhase: Math.random() * Math.PI * 2,
      driftAmp: 0.003 + Math.random() * 0.004,
      baseSize: 0.010 + Math.random() * 0.007,
      hasCurl: i % 3 === 0,
    }));

    const embers = Array.from({ length: 20 }, (_, i) => ({
      age: i / 20,
      speed: 0.22 + Math.random() * 0.15,
      xOff: (Math.random() - 0.5) * 0.04,
      phase: Math.random() * Math.PI * 2,
      size: 1.4 + Math.random() * 1.8,
    }));

    const archBlossomPetals = Array.from({ length: 10 }, (_, i) => ({
      age: i / 10,
      speed: 0.07 + Math.random() * 0.04,
      xBase: i % 2 === 0 ? 0.16 + Math.random() * 0.13 : 0.71 + Math.random() * 0.13,
      phase: Math.random() * Math.PI * 2,
      color: i % 2 === 0 ? 'rgba(218, 52, 68, 0.80)' : 'rgba(246, 174, 48, 0.82)',
    }));

    // Exact diya & lantern positions calibrated on bengali_chadnatola_empty_bg
    const diyaCoords = [
      { nx: 0.268, ny: 0.517, scale: 0.72 },
      { nx: 0.362, ny: 0.453, scale: 0.72 },
      { nx: 0.640, ny: 0.454, scale: 0.72 },
      { nx: 0.733, ny: 0.518, scale: 0.72 },
      { nx: 0.060, ny: 0.888, scale: 1.00 },
      { nx: 0.123, ny: 0.875, scale: 0.88 },
      { nx: 0.878, ny: 0.875, scale: 0.88 },
      { nx: 0.942, ny: 0.888, scale: 1.00 },
    ];

    const coupleOffCanvas = document.createElement('canvas');
    const coupleOffCtx = coupleOffCanvas.getContext('2d');

    let ritualPhaseOffset = 0;
    heroStage.addEventListener('click', (e) => {
      if (!doorsOpened || e.target.closest('button, #door-overlay')) return;
      ritualPhaseOffset += 1.8;
    });

    function resizeHeroCanvas() {
      const rect = heroStage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      heroLiveCanvas.width = Math.max(1, Math.round(rect.width * dpr));
      heroLiveCanvas.height = Math.max(1, Math.round(rect.height * dpr));
      coupleOffCanvas.width = heroLiveCanvas.width;
      coupleOffCanvas.height = heroLiveCanvas.height;
    }

    resizeHeroCanvas();
    window.addEventListener('resize', resizeHeroCanvas);

    function drawSingleCouplePose(targetCtx, img, cx, baseY, drawW, alpha, fireGlow) {
      if (!img.complete || !img.naturalWidth || alpha <= 0.004) return;
      const drawH = drawW * (img.naturalHeight / img.naturalWidth);
      const x0 = cx - drawW * 0.5;
      const y0 = baseY - drawH;

      targetCtx.save();
      targetCtx.globalAlpha = alpha;
      targetCtx.imageSmoothingEnabled = true;
      targetCtx.imageSmoothingQuality = 'high';
      targetCtx.drawImage(img, x0, y0, drawW, drawH);

      if (fireGlow > 0 && alpha > 0.2) {
        targetCtx.save();
        targetCtx.globalCompositeOperation = 'lighter';
        const gy = baseY - drawH * 0.08;
        const fRefl = targetCtx.createRadialGradient(cx, gy, 0, cx, gy, drawW * 0.16);
        fRefl.addColorStop(0, `rgba(255, 165, 62, ${(0.055 * fireGlow * alpha).toFixed(3)})`);
        fRefl.addColorStop(1, 'rgba(255, 110, 28, 0)');
        targetCtx.fillStyle = fRefl;
        targetCtx.beginPath();
        targetCtx.ellipse(cx, gy, drawW * 0.16, drawH * 0.10, 0, 0, Math.PI * 2);
        targetCtx.fill();
        targetCtx.restore();
      }

      targetCtx.restore();
    }

    function drawGhibliFlame(fx, fy, w, h, t, seed, outerColor, innerColor, outlined) {
      const sway1 = Math.sin(t * 6.8 + seed) * w * 0.28;
      const sway2 = Math.cos(t * 9.8 + seed * 1.7) * w * 0.22;
      const heightPulse = h * (0.86 + 0.17 * Math.sin(t * 8.6 + seed));

      heroCtx.save();
      heroCtx.beginPath();
      heroCtx.moveTo(fx - w * 0.5, fy);
      heroCtx.bezierCurveTo(
        fx - w * 0.58,
        fy - heightPulse * 0.34,
        fx - w * 0.18 + sway2,
        fy - heightPulse * 0.72,
        fx + sway1,
        fy - heightPulse
      );
      heroCtx.bezierCurveTo(
        fx + w * 0.22 + sway2,
        fy - heightPulse * 0.70,
        fx + w * 0.58,
        fy - heightPulse * 0.34,
        fx + w * 0.5,
        fy
      );
      heroCtx.closePath();

      const grad = heroCtx.createLinearGradient(fx, fy, fx + sway1, fy - heightPulse);
      grad.addColorStop(0, outerColor);
      grad.addColorStop(0.52, innerColor);
      grad.addColorStop(1, 'rgba(255, 244, 178, 0.96)');
      heroCtx.fillStyle = grad;
      heroCtx.fill();

      if (outlined) {
        heroCtx.strokeStyle = 'rgba(176, 62, 18, 0.62)';
        heroCtx.lineWidth = Math.max(0.8, w * 0.04);
        heroCtx.stroke();
      }
      heroCtx.restore();
    }

    let lastTs = performance.now();
    function renderHeroFrame(now) {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const t = now * 0.001;

      if (heroImg.complete && heroImg.naturalWidth > 0 && heroStage.getBoundingClientRect().bottom > -60) {
        const cw = heroLiveCanvas.width;
        const ch = heroLiveCanvas.height;
        const iw = heroImg.naturalWidth;
        const ih = heroImg.naturalHeight;

        let zoom = 1.08;
        if (doorsOpened) {
          const elapsed = Math.min(1, (now - doorOpenedAt) / 4100);
          const easeOut = 1 - Math.pow(1 - elapsed, 3);
          zoom = 1.08 - 0.08 * easeOut;
        }

        const baseScale = Math.max(cw / iw, ch / ih) * zoom;
        const dw = iw * baseScale;
        const dh = ih * baseScale;
        const ox = (cw - dw) * 0.5;
        const oy = (ch - dh) * 0.42;

        heroCtx.clearRect(0, 0, cw, ch);
        heroCtx.drawImage(heroImg, 0, 0, iw, ih, ox, oy, dw, dh);

        const fireGlow = 0.85 + 0.15 * Math.sin(t * 5.2);
        const coupleCX = ox + 0.500 * dw;
        const coupleBaseY = oy + 0.802 * dh;
        const coupleDrawW = dw * 0.545;

        // Soft warm contact shadow beneath the couple's ceremonial carpets
        const cShadow = heroCtx.createRadialGradient(coupleCX, coupleBaseY, 0, coupleCX, coupleBaseY, coupleDrawW * 0.52);
        cShadow.addColorStop(0, 'rgba(64, 18, 16, 0.28)');
        cShadow.addColorStop(0.7, 'rgba(64, 18, 16, 0.12)');
        cShadow.addColorStop(1, 'rgba(64, 18, 16, 0)');
        heroCtx.fillStyle = cShadow;
        heroCtx.beginPath();
        heroCtx.ellipse(coupleCX, coupleBaseY - dh * 0.005, coupleDrawW * 0.50, dh * 0.024, 0, 0, Math.PI * 2);
        heroCtx.fill();

        // Dynamic Pushpanjali <-> Sindoor Daan cadence (3.6s full loop) without lingering
        const ritualElapsed = doorsOpened ? Math.max(0, (now - doorOpenedAt) * 0.001) + ritualPhaseOffset : 0;
        const cycleDur = 3.6;
        const cycT = ritualElapsed % cycleDur;
        let sindoorMix = 0;
        if (cycT >= 1.15 && cycT < 1.65) {
          const u = (cycT - 1.15) / 0.50;
          sindoorMix = u * u * u * (u * (u * 6 - 15) + 10);
        } else if (cycT >= 1.65 && cycT < 3.10) {
          sindoorMix = 1;
        } else if (cycT >= 3.10 && cycT < 3.60) {
          const u = 1 - (cycT - 3.10) / 0.50;
          sindoorMix = u * u * u * (u * (u * 6 - 15) + 10);
        }

        // Match anatomical character scale cleanly across both PNG widths (982px vs 1022px)
        const flowersW = coupleDrawW;
        const sindoorW =
          coupleFlowersImg.naturalWidth > 0 && coupleSindoorImg.naturalWidth > 0
            ? coupleDrawW * (coupleSindoorImg.naturalWidth / coupleFlowersImg.naturalWidth)
            : coupleDrawW;

        // Soft warm sunset aura behind the couple peaking gently mid-transition
        const transitionPulse = Math.sin(sindoorMix * Math.PI);
        if (transitionPulse > 0.02) {
          heroCtx.save();
          heroCtx.globalCompositeOperation = 'lighter';
          const auraY = coupleBaseY - dh * 0.22;
          const auraGrad = heroCtx.createRadialGradient(coupleCX, auraY, 0, coupleCX, auraY, coupleDrawW * 0.62);
          auraGrad.addColorStop(0, `rgba(255, 214, 130, ${(0.16 * transitionPulse).toFixed(3)})`);
          auraGrad.addColorStop(0.55, `rgba(246, 152, 82, ${(0.07 * transitionPulse).toFixed(3)})`);
          auraGrad.addColorStop(1, 'rgba(246, 152, 82, 0)');
          heroCtx.fillStyle = auraGrad;
          heroCtx.beginPath();
          heroCtx.ellipse(coupleCX, auraY, coupleDrawW * 0.62, dh * 0.28, 0, 0, Math.PI * 2);
          heroCtx.fill();
          heroCtx.restore();
        }

        // 1. Draw Pushpanjali or Sindoor Daan (using offscreen linear premultiplied blend during dissolve to eliminate see-through holes)
        if (sindoorMix <= 0.004) {
          drawSingleCouplePose(heroCtx, coupleFlowersImg, coupleCX, coupleBaseY, flowersW, 1, fireGlow);
        } else if (sindoorMix >= 0.996) {
          drawSingleCouplePose(heroCtx, coupleSindoorImg, coupleCX, coupleBaseY, sindoorW, 1, fireGlow);
        } else {
          coupleOffCtx.globalCompositeOperation = 'source-over';
          coupleOffCtx.globalAlpha = 1;
          coupleOffCtx.clearRect(0, 0, cw, ch);
          drawSingleCouplePose(coupleOffCtx, coupleFlowersImg, coupleCX, coupleBaseY, flowersW, 1 - sindoorMix, 0);
          coupleOffCtx.globalCompositeOperation = 'lighter';
          drawSingleCouplePose(coupleOffCtx, coupleSindoorImg, coupleCX, coupleBaseY, sindoorW, sindoorMix, 0);
          coupleOffCtx.globalCompositeOperation = 'source-over';
          heroCtx.drawImage(coupleOffCanvas, 0, 0);
        }

        // Gentle auspicious petals fluttering around the couple
        archBlossomPetals.forEach((pt) => {
          pt.age += pt.speed * dt;
          if (pt.age >= 1) pt.age -= 1;
          const px = ox + (pt.xBase + Math.sin(t * 1.4 + pt.phase + pt.age * 4) * 0.025) * dw;
          const py = oy + (0.52 + pt.age * 0.28) * dh;
          heroCtx.save();
          heroCtx.translate(px, py);
          heroCtx.rotate(t * 1.8 + pt.phase);
          heroCtx.globalAlpha = Math.sin(pt.age * Math.PI) * 0.85;
          heroCtx.fillStyle = pt.color;
          heroCtx.beginPath();
          heroCtx.ellipse(0, 0, dw * 0.006, dw * 0.0036, 0, 0, Math.PI * 2);
          heroCtx.fill();
          heroCtx.restore();
        });

        // 2. User's 3-Tiered Terracotta Hom Kund seated front-center on the marble courtyard
        const kundCX = ox + 0.500 * dw;
        const kundBaseY = oy + 0.862 * dh;
        const kundW = dw * 0.245;
        if (homKundImg.complete && homKundImg.naturalWidth > 0) {
          const kundH = kundW * (homKundImg.naturalHeight / homKundImg.naturalWidth);
          const kShadow = heroCtx.createRadialGradient(kundCX, kundBaseY - kundH * 0.10, 0, kundCX, kundBaseY - kundH * 0.10, kundW * 0.54);
          kShadow.addColorStop(0, 'rgba(54, 16, 12, 0.34)');
          kShadow.addColorStop(1, 'rgba(54, 16, 12, 0)');
          heroCtx.fillStyle = kShadow;
          heroCtx.beginPath();
          heroCtx.ellipse(kundCX, kundBaseY - kundH * 0.08, kundW * 0.52, kundH * 0.22, 0, 0, Math.PI * 2);
          heroCtx.fill();

          heroCtx.drawImage(homKundImg, kundCX - kundW * 0.5, kundBaseY - kundH, kundW, kundH);
        }

        // 3. Curling Ghibli Watercolor Smoke ("dhua") rising from the crossed wood logs
        const fireX = ox + 0.500 * dw;
        const fireBaseY = oy + 0.800 * dh;
        smokePuffs.forEach((p) => {
          p.age += p.speed * dt;
          if (p.age >= 1) p.age -= 1;

          const riseY = oy + (0.745 - p.age * 0.185) * dh;
          const curlX =
            fireX +
            Math.sin(p.age * 6.5 + t * 1.85 + p.driftPhase) * (dw * p.driftAmp * (0.4 + p.age * 1.9));
          const radius = dw * p.baseSize * (0.8 + p.age * 2.2);
          const fade = Math.sin(p.age * Math.PI) * 0.34 * (1 - p.age * 0.35);

          const sGrad = heroCtx.createRadialGradient(curlX, riseY, 0, curlX, riseY, radius);
          sGrad.addColorStop(0, `rgba(248, 240, 226, ${fade.toFixed(3)})`);
          sGrad.addColorStop(0.55, `rgba(224, 210, 194, ${(fade * 0.65).toFixed(3)})`);
          sGrad.addColorStop(1, 'rgba(224, 210, 194, 0)');
          heroCtx.fillStyle = sGrad;
          heroCtx.beginPath();
          heroCtx.arc(curlX, riseY, radius, 0, Math.PI * 2);
          heroCtx.fill();

          if (p.hasCurl) {
            heroCtx.save();
            heroCtx.strokeStyle = `rgba(176, 146, 118, ${(fade * 0.8).toFixed(3)})`;
            heroCtx.lineWidth = Math.max(0.8, dw * 0.0018);
            heroCtx.beginPath();
            heroCtx.arc(curlX + radius * 0.15, riseY, radius * 0.55, 0.2, Math.PI * 1.35);
            heroCtx.stroke();
            heroCtx.restore();
          }
        });

        // 4. Live Burning Ghibli Watercolor-Ink Flames ("aag") rising right out of the kund logs
        const fw = dw * 0.056;
        const fh = dh * 0.068;
        drawGhibliFlame(fireX - fw * 0.36, fireBaseY, fw * 0.46, fh * 0.72, t, 0.4, 'rgba(226, 68, 18, 0.90)', 'rgba(252, 152, 36, 0.95)', true);
        drawGhibliFlame(fireX + fw * 0.36, fireBaseY, fw * 0.46, fh * 0.70, t, 2.1, 'rgba(226, 68, 18, 0.90)', 'rgba(252, 152, 36, 0.95)', true);
        drawGhibliFlame(fireX - fw * 0.14, fireBaseY, fw * 0.56, fh * 0.90, t, 1.3, 'rgba(242, 92, 22, 0.94)', 'rgba(255, 188, 48, 0.97)', true);
        drawGhibliFlame(fireX + fw * 0.15, fireBaseY, fw * 0.54, fh * 0.86, t, 3.7, 'rgba(242, 92, 22, 0.94)', 'rgba(255, 188, 48, 0.97)', true);
        drawGhibliFlame(fireX, fireBaseY, fw * 0.60, fh * 1.04, t, 5.2, 'rgba(248, 114, 24, 0.96)', 'rgba(255, 214, 72, 0.98)', true);
        drawGhibliFlame(fireX, fireBaseY - fh * 0.04, fw * 0.32, fh * 0.56, t * 1.25, 0.9, 'rgba(255, 224, 110, 0.95)', 'rgba(255, 252, 220, 0.98)', false);

        // 5. Additive Warm Fire Glow, Sparks & Flickering Brass Diya Pradips
        heroCtx.save();
        heroCtx.globalCompositeOperation = 'lighter';

        const glowRadius = dw * (0.145 + 0.015 * Math.sin(t * 11.0));
        const glowGrad = heroCtx.createRadialGradient(
          fireX, fireBaseY - dh * 0.02, 0,
          fireX, fireBaseY - dh * 0.02, glowRadius
        );
        glowGrad.addColorStop(0, 'rgba(255, 165, 48, 0.34)');
        glowGrad.addColorStop(0.45, 'rgba(255, 102, 24, 0.16)');
        glowGrad.addColorStop(1, 'rgba(255, 80, 15, 0)');
        heroCtx.fillStyle = glowGrad;
        heroCtx.beginPath();
        heroCtx.arc(fireX, fireBaseY - dh * 0.02, glowRadius, 0, Math.PI * 2);
        heroCtx.fill();

        // Subtle warm pulse on central brass hanging lantern
        const lanX = ox + 0.500 * dw;
        const lanY = oy + 0.528 * dh;
        const lanR = dw * (0.045 + 0.006 * Math.sin(t * 3.8));
        const lanGlow = heroCtx.createRadialGradient(lanX, lanY, 0, lanX, lanY, lanR);
        lanGlow.addColorStop(0, 'rgba(255, 234, 145, 0.38)');
        lanGlow.addColorStop(1, 'rgba(255, 190, 80, 0)');
        heroCtx.fillStyle = lanGlow;
        heroCtx.beginPath();
        heroCtx.arc(lanX, lanY, lanR, 0, Math.PI * 2);
        heroCtx.fill();

        embers.forEach((em) => {
          em.age += em.speed * dt;
          if (em.age >= 1) em.age -= 1;
          const ex = fireX + dw * em.xOff + Math.sin(t * 4.2 + em.phase + em.age * 5) * (dw * 0.014);
          const ey = fireBaseY - em.age * dh * 0.16;
          const alpha = Math.sin(em.age * Math.PI) * 0.9;
          heroCtx.fillStyle = `rgba(255, 206, 98, ${alpha.toFixed(3)})`;
          heroCtx.beginPath();
          heroCtx.arc(ex, ey, em.size * (cw / 600), 0, Math.PI * 2);
          heroCtx.fill();
        });

        diyaCoords.forEach((d, idx) => {
          const lx = ox + d.nx * dw;
          const ly = oy + d.ny * dh;
          const lr = dw * 0.020 * d.scale * (0.88 + 0.14 * Math.sin(t * 10 + idx));
          const dGlow = heroCtx.createRadialGradient(lx, ly - 3, 0, lx, ly - 3, lr);
          dGlow.addColorStop(0, 'rgba(255, 232, 140, 0.65)');
          dGlow.addColorStop(0.5, 'rgba(255, 145, 32, 0.24)');
          dGlow.addColorStop(1, 'rgba(255, 100, 15, 0)');
          heroCtx.fillStyle = dGlow;
          heroCtx.beginPath();
          heroCtx.arc(lx, ly - 3, lr, 0, Math.PI * 2);
          heroCtx.fill();
          drawGhibliFlame(lx, ly, dw * 0.010 * d.scale, dh * 0.017 * d.scale, t * 1.1, idx * 1.7, 'rgba(255,120,20,0.90)', 'rgba(255,238,165,0.98)', false);
        });

        heroCtx.restore();
        window.__heroLiveFrameCount = (window.__heroLiveFrameCount || 0) + 1;
      }

      requestAnimationFrame(renderHeroFrame);
    }

    requestAnimationFrame(renderHeroFrame);
  }

  initHeroLiveScene();

  function openDoors() {
    if (doorsOpened) return;
    doorsOpened = true;
    doorOpenedAt = performance.now();
    window.clearTimeout(doorTextTimer);
    heroStage.classList.remove('is-waiting-tap');
    heroStage.classList.add('is-opened');
    audioEngine.start();

    doorTextTimer = window.setTimeout(() => {
      heroStage.classList.add('is-text-visible');
      document.body.classList.remove('is-scroll-locked');
    }, 2050);
  }

  function resetDoors() {
    doorsOpened = false;
    window.clearTimeout(doorTextTimer);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    heroStage.classList.remove('is-text-visible', 'is-opened');
    heroStage.classList.add('is-waiting-tap');
    document.body.classList.add('is-scroll-locked');
    audioEngine.stop(true);
  }

  doorOverlay.addEventListener('click', openDoors);
  doorOverlay.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openDoors();
    }
  });

  scrollDownBtn.addEventListener('click', () => {
    document.getElementById('wording-section').scrollIntoView({ behavior: 'smooth' });
  });

  backBtn.addEventListener('click', () => {
    if (doorsOpened) {
      resetDoors();
    } else {
      openDoors();
    }
  });

  // ---------------------------------------------------------------------------
  // 3. AMBIENT FALLING ROSE & SHIULI PETALS
  // ---------------------------------------------------------------------------
  const petalCanvas = document.getElementById('petal-canvas');
  const petalCtx = petalCanvas.getContext('2d');
  let petals = [];

  function resizeCanvases() {
    petalCanvas.width = window.innerWidth;
    petalCanvas.height = window.innerHeight;
    const confettiCanvas = document.getElementById('confetti-canvas');
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }

  function initPetals() {
    resizeCanvases();
    const count = window.innerWidth < 600 ? 16 : 26;
    petals = Array.from({ length: count }, () => ({
      x: Math.random() * petalCanvas.width,
      y: Math.random() * petalCanvas.height,
      size: 5 + Math.random() * 6,
      speedY: 0.45 + Math.random() * 0.7,
      speedX: (Math.random() - 0.5) * 0.45,
      swayOffset: Math.random() * Math.PI * 2,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.025,
      isShiuli: Math.random() < 0.25,
    }));
  }

  function animatePetals(ts) {
    petalCtx.clearRect(0, 0, petalCanvas.width, petalCanvas.height);
    const t = ts * 0.001;
    petals.forEach((p) => {
      p.y += p.speedY;
      p.x += p.speedX + Math.sin(t + p.swayOffset) * 0.35;
      p.angle += p.spin;

      if (p.y > petalCanvas.height + 20) {
        p.y = -15;
        p.x = Math.random() * petalCanvas.width;
      }

      petalCtx.save();
      petalCtx.translate(p.x, p.y);
      petalCtx.rotate(p.angle);
      petalCtx.globalAlpha = p.isShiuli ? 0.52 : 0.48;
      petalCtx.fillStyle = p.isShiuli ? '#fff4e4' : '#be152c';
      petalCtx.beginPath();
      petalCtx.ellipse(0, 0, p.size, p.size * 0.62, 0, 0, Math.PI * 2);
      petalCtx.fill();
      if (p.isShiuli) {
        petalCtx.fillStyle = '#e6782a';
        petalCtx.beginPath();
        petalCtx.arc(-p.size * 0.55, 0, 1.8, 0, Math.PI * 2);
        petalCtx.fill();
      }
      petalCtx.restore();
    });
    requestAnimationFrame(animatePetals);
  }

  window.addEventListener('resize', resizeCanvases);
  initPetals();
  requestAnimationFrame(animatePetals);

  // ---------------------------------------------------------------------------
  // 4. GOLD SCRATCH CARD + CONFETTI + LIVE COUNTDOWN
  // ---------------------------------------------------------------------------
  const scratchCanvas = document.getElementById('scratch-canvas');
  const scratchCtx = scratchCanvas.getContext('2d', { willReadFrequently: true });
  const scratchStatus = document.getElementById('scratch-status-text');
  const scratchResetBtn = document.getElementById('scratch-reset-btn');
  const confettiCanvas = document.getElementById('confetti-canvas');
  const confettiCtx = confettiCanvas.getContext('2d');

  let isDrawing = false;
  let isRevealed = false;
  let countdownInterval = null;
  let confettiPieces = [];
  let confettiRunning = false;

  function drawGoldFoil() {
    isRevealed = false;
    scratchCanvas.classList.remove('is-cleared');
    scratchResetBtn.hidden = true;
    scratchStatus.textContent = 'The start of a beautiful journey…';
    clearCountdownDisplay();

    const w = scratchCanvas.width;
    const h = scratchCanvas.height;
    scratchCtx.globalCompositeOperation = 'source-over';
    scratchCtx.clearRect(0, 0, w, h);

    const grad = scratchCtx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#5e0814');
    grad.addColorStop(0.28, '#971225');
    grad.addColorStop(0.5, '#b2192e');
    grad.addColorStop(0.75, '#8a1021');
    grad.addColorStop(1, '#580712');
    scratchCtx.fillStyle = grad;
    scratchCtx.fillRect(0, 0, w, h);

    scratchCtx.fillStyle = 'rgba(246, 206, 120, 0.14)';
    for (let x = -h; x < w + h; x += 28) {
      scratchCtx.beginPath();
      scratchCtx.moveTo(x, 0);
      scratchCtx.lineTo(x + 12, 0);
      scratchCtx.lineTo(x + 12 + h * 0.45, h);
      scratchCtx.lineTo(x + h * 0.45, h);
      scratchCtx.closePath();
      scratchCtx.fill();
    }

    scratchCtx.strokeStyle = 'rgba(229, 180, 91, 0.78)';
    scratchCtx.lineWidth = 2;
    scratchCtx.strokeRect(14, 14, w - 28, h - 28);
    scratchCtx.strokeStyle = 'rgba(255, 240, 202, 0.55)';
    scratchCtx.lineWidth = 1.2;
    scratchCtx.strokeRect(20, 20, w - 40, h - 40);

    scratchCtx.fillStyle = 'rgba(246, 210, 130, 0.72)';
    scratchCtx.font = '20px serif';
    scratchCtx.textAlign = 'center';
    scratchCtx.fillText('✿', 38, 44);
    scratchCtx.fillText('✿', w - 38, 44);
    scratchCtx.fillText('❀', 38, h - 30);
    scratchCtx.fillText('❀', w - 38, h - 30);

    scratchCtx.fillStyle = '#fde6ab';
    scratchCtx.font = '700 22px "Playfair Display", Georgia, serif';
    scratchCtx.fillText('★  Scratch To Reveal Our Wedding Date  ★', w / 2, h / 2 - 6);

    scratchCtx.fillStyle = '#f4cfa0';
    scratchCtx.font = '600 14px "Quicksand", "Jost", sans-serif';
    scratchCtx.fillText('GENTLY SWIPE TO REVEAL', w / 2, h / 2 + 28);
  }

  function clearCountdownDisplay() {
    if (countdownInterval) {
      clearInterval(countdownInterval);
      countdownInterval = null;
    }
    ['cd-days', 'cd-hours', 'cd-minutes', 'cd-seconds'].forEach((id) => {
      document.getElementById(id).textContent = '—';
    });
  }

  function updateCountdownTick() {
    const { targetTimestamp } = parseDateParts(stateConfig.weddingDate);
    const diff = Math.max(0, targetTimestamp - Date.now());
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    document.getElementById('cd-days').textContent = pad2(days);
    document.getElementById('cd-hours').textContent = pad2(hours);
    document.getElementById('cd-minutes').textContent = pad2(mins);
    document.getElementById('cd-seconds').textContent = pad2(secs);
  }

  function launchConfetti() {
    const rect = scratchCanvas.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;
    const colors = ['#f4d17a', '#d79e36', '#a61c2e', '#fff2cc', '#e8875b'];

    confettiPieces = Array.from({ length: 85 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 8;
      return {
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
      };
    });

    if (!confettiRunning) {
      confettiRunning = true;
      requestAnimationFrame(stepConfetti);
    }
  }

  function stepConfetti() {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiPieces = confettiPieces.filter((c) => c.life > 0.02);
    confettiPieces.forEach((c) => {
      c.vy += 0.22;
      c.x += c.vx;
      c.y += c.vy;
      c.rot += c.vRot;
      c.life *= 0.982;

      confettiCtx.save();
      confettiCtx.translate(c.x, c.y);
      confettiCtx.rotate(c.rot);
      confettiCtx.globalAlpha = c.life;
      confettiCtx.fillStyle = c.color;
      confettiCtx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      confettiCtx.restore();
    });

    if (confettiPieces.length > 0) {
      requestAnimationFrame(stepConfetti);
    } else {
      confettiRunning = false;
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  function revealScratchCard() {
    if (isRevealed) return;
    isRevealed = true;
    scratchCanvas.classList.add('is-cleared');
    scratchResetBtn.hidden = false;
    scratchStatus.textContent = 'The countdown has begun — see you at the celebrations!';
    launchConfetti();
    updateCountdownTick();
    if (!countdownInterval) {
      countdownInterval = window.setInterval(updateCountdownTick, 1000);
    }
  }

  function getScratchCoords(e) {
    const rect = scratchCanvas.getBoundingClientRect();
    const scaleX = scratchCanvas.width / rect.width;
    const scaleY = scratchCanvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  function scratchAt(x, y) {
    scratchCtx.globalCompositeOperation = 'destination-out';
    scratchCtx.beginPath();
    scratchCtx.arc(x, y, 28, 0, Math.PI * 2);
    scratchCtx.fill();
  }

  function checkScratchProgress() {
    if (isRevealed) return;
    const imgData = scratchCtx.getImageData(
      0,
      0,
      scratchCanvas.width,
      scratchCanvas.height
    ).data;
    let total = 0;
    let cleared = 0;
    for (let i = 3; i < imgData.length; i += 32) {
      total += 1;
      if (imgData[i] < 128) cleared += 1;
    }
    if (cleared / total >= 0.34) {
      revealScratchCard();
    }
  }

  scratchCanvas.addEventListener('pointerdown', (e) => {
    if (isRevealed) return;
    isDrawing = true;
    scratchCanvas.setPointerCapture(e.pointerId);
    const { x, y } = getScratchCoords(e);
    scratchAt(x, y);
    checkScratchProgress();
  });

  scratchCanvas.addEventListener('pointermove', (e) => {
    if (!isDrawing || isRevealed) return;
    const { x, y } = getScratchCoords(e);
    scratchAt(x, y);
    checkScratchProgress();
  });

  ['pointerup', 'pointercancel'].forEach((evt) => {
    scratchCanvas.addEventListener(evt, () => {
      isDrawing = false;
    });
  });

  scratchResetBtn.addEventListener('click', drawGoldFoil);
  drawGoldFoil();

  // ---------------------------------------------------------------------------
  // 5. HANGING POLAROID PHOTO GALLERY & LIGHTBOX
  // ---------------------------------------------------------------------------
  const gallerySection = document.getElementById('gallery-section');
  const polaroidViewport = document.getElementById('polaroid-viewport');
  const polaroidTrack = document.getElementById('polaroid-track');
  const swipeHintPill = document.getElementById('gallery-swipe-hint');
  const swipeDotsWrap = document.getElementById('gallery-swipe-dots');
  const carouselIndicator = document.getElementById('carousel-indicator');
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  let carouselIndex = 0;
  let activeLightboxIdx = 0;
  let isSwipingGallery = false;
  let swipeStartX = 0;
  let swipeDragX = 0;
  let didSwipeGallery = false;
  let galleryNudgeDone = false;

  function renderGallery() {
    polaroidTrack.innerHTML = '';
    GALLERY_PHOTOS.forEach((photo, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'polaroid-card';
      btn.setAttribute('aria-label', `Open photo ${idx + 1}: ${photo.caption}`);
      btn.innerHTML = `
        <span class="wooden-clip" aria-hidden="true"></span>
        <img src="${photo.src}" alt="${photo.caption}" class="polaroid-img" loading="lazy" draggable="false" />
        <p class="polaroid-caption">${photo.caption}</p>
        <span class="polaroid-floral-badge" aria-hidden="true">✿</span>
      `;
      btn.addEventListener('click', (e) => {
        if (didSwipeGallery) {
          e.preventDefault();
          didSwipeGallery = false;
          return;
        }
        openLightbox(idx);
      });
      polaroidTrack.appendChild(btn);
    });
    updateCarouselPosition();
  }

  function getVisibleCardsCount() {
    return window.innerWidth <= 480 ? 1 : 2;
  }

  function getMaxCarouselIndex() {
    return Math.max(0, GALLERY_PHOTOS.length - getVisibleCardsCount());
  }

  function getCardStepPx() {
    const cards = polaroidTrack.querySelectorAll('.polaroid-card');
    return cards.length ? cards[0].offsetWidth + 16 : 200;
  }

  function renderSwipeDots(maxIndex) {
    if (!swipeDotsWrap) return;
    const count = maxIndex + 1;
    if (swipeDotsWrap.children.length !== count) {
      swipeDotsWrap.innerHTML = '';
      for (let i = 0; i < count; i += 1) {
        const dot = document.createElement('span');
        dot.className = 'swipe-dot';
        swipeDotsWrap.appendChild(dot);
      }
    }
    Array.from(swipeDotsWrap.children).forEach((dot, idx) => {
      dot.classList.toggle('is-active', idx === carouselIndex);
    });
  }

  function updateCarouselPosition() {
    const cards = polaroidTrack.querySelectorAll('.polaroid-card');
    if (!cards.length) return;
    const visible = getVisibleCardsCount();
    const maxIndex = getMaxCarouselIndex();
    carouselIndex = Math.min(Math.max(0, carouselIndex), maxIndex);

    const cardWidth = getCardStepPx();
    polaroidTrack.style.transform = `translateX(-${carouselIndex * cardWidth}px)`;

    renderSwipeDots(maxIndex);
    const startNum = carouselIndex + 1;
    const endNum = Math.min(GALLERY_PHOTOS.length, carouselIndex + visible);
    carouselIndicator.textContent =
      visible === 1
        ? `${startNum} / ${GALLERY_PHOTOS.length}`
        : `${startNum}–${endNum} / ${GALLERY_PHOTOS.length}`;
  }

  if (polaroidViewport) {
    polaroidViewport.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      isSwipingGallery = true;
      swipeStartX = e.clientX;
      swipeDragX = 0;
      didSwipeGallery = false;
      galleryNudgeDone = true;
      polaroidTrack.classList.remove('is-nudge-demo');
      polaroidViewport.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (!isSwipingGallery) return;
      swipeDragX = e.clientX - swipeStartX;
      if (Math.abs(swipeDragX) > 6) {
        didSwipeGallery = true;
      }
      const baseOffset = -carouselIndex * getCardStepPx();
      const maxPull = getMaxCarouselIndex() * getCardStepPx();
      const nextX = Math.max(-maxPull - 36, Math.min(36, baseOffset + swipeDragX));
      polaroidTrack.style.transform = `translateX(${nextX}px)`;
    });

    const finishSwipe = () => {
      if (!isSwipingGallery) return;
      isSwipingGallery = false;
      polaroidViewport.classList.remove('is-dragging');
      if (swipeDragX < -38 && carouselIndex < getMaxCarouselIndex()) {
        carouselIndex += 1;
      } else if (swipeDragX > 38 && carouselIndex > 0) {
        carouselIndex -= 1;
      }
      updateCarouselPosition();
      window.setTimeout(() => {
        didSwipeGallery = false;
      }, 60);
    };

    window.addEventListener('pointerup', finishSwipe);
    window.addEventListener('pointercancel', finishSwipe);
  }

  if (swipeHintPill) {
    swipeHintPill.addEventListener('click', () => {
      galleryNudgeDone = true;
      polaroidTrack.classList.remove('is-nudge-demo');
      const maxIdx = getMaxCarouselIndex();
      carouselIndex = carouselIndex < maxIdx ? carouselIndex + 1 : 0;
      updateCarouselPosition();
    });
  }

  // Show the visitor a gentle one-time slide peek when Blessed Moments first enters view
  if (gallerySection && 'IntersectionObserver' in window) {
    const nudgeObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !galleryNudgeDone && carouselIndex === 0) {
            galleryNudgeDone = true;
            polaroidTrack.classList.add('is-nudge-demo');
            polaroidTrack.addEventListener(
              'animationend',
              () => {
                polaroidTrack.classList.remove('is-nudge-demo');
              },
              { once: true }
            );
            nudgeObs.disconnect();
          }
        });
      },
      { threshold: 0.45 }
    );
    nudgeObs.observe(gallerySection);
  }

  window.addEventListener('resize', updateCarouselPosition);

  function openLightbox(idx) {
    activeLightboxIdx = (idx + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length;
    const item = GALLERY_PHOTOS[activeLightboxIdx];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.caption;
    lightboxCaption.textContent = item.caption;
    lightboxCounter.textContent = `${activeLightboxIdx + 1} / ${GALLERY_PHOTOS.length}`;
    lightboxModal.hidden = false;
  }

  function closeLightbox() {
    lightboxModal.hidden = true;
  }

  document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
  document.getElementById('lightbox-prev').addEventListener('click', () => openLightbox(activeLightboxIdx - 1));
  document.getElementById('lightbox-next').addEventListener('click', () => openLightbox(activeLightboxIdx + 1));

  lightboxModal.addEventListener('click', (e) => {
    if (e.target === lightboxModal) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (lightboxModal.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') openLightbox(activeLightboxIdx - 1);
    if (e.key === 'ArrowRight') openLightbox(activeLightboxIdx + 1);
  });

  renderGallery();

  // ---------------------------------------------------------------------------
  // 6. CELEBRATION SCROLL CARDS & SCROLL-LINKED VINTAGE CAR
  // ---------------------------------------------------------------------------
  const eventsList = document.getElementById('events-list');
  const routeTimelineWrap = document.getElementById('route-timeline-wrap');
  const routeNodesWrap = document.getElementById('route-nodes');
  const routeCar = document.getElementById('route-car');
  const routeProgress = document.getElementById('route-track-progress');
  let routeDots = Array.from(document.querySelectorAll('.route-dot'));

  function deriveCalendarRange(ceremony) {
    if (ceremony.calStart && ceremony.calEnd) {
      return { startStr: ceremony.calStart, endStr: ceremony.calEnd };
    }
    const parsed = Date.parse(ceremony.date || '');
    if (!Number.isNaN(parsed)) {
      const dt = new Date(parsed);
      const ymd = `${dt.getFullYear()}${pad2(dt.getMonth() + 1)}${pad2(dt.getDate())}`;
      return { startStr: `${ymd}T180000`, endStr: `${ymd}T230000` };
    }
    const fallbackYmd = stateConfig.weddingDate.replace(/-/g, '');
    return { startStr: `${fallbackYmd}T180000`, endStr: `${fallbackYmd}T230000` };
  }

  function buildCalendarUrl(ceremony, weddingDateParts) {
    const derived = deriveCalendarRange(ceremony);
    const startStr = ceremony.usesMainDate
      ? `${stateConfig.weddingDate.replace(/-/g, '')}T190000`
      : derived.startStr;
    const endStr = ceremony.usesMainDate
      ? `${stateConfig.weddingDate.replace(/-/g, '')}T235900`
      : derived.endStr;
    const venue = ceremony.usesMainDate ? stateConfig.mainVenue : ceremony.venue;
    const title = `${ceremony.title} — ${stateConfig.groomName} & ${stateConfig.brideName}`;
    const details = `${ceremony.desc} (${ceremony.usesMainDate ? weddingDateParts.fullLabel : ceremony.date})`;
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: title,
      dates: `${startStr}/${endStr}`,
      details,
      location: venue,
      ctz: 'Asia/Kolkata',
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  function renderCeremonies() {
    const dateParts = parseDateParts(stateConfig.weddingDate);
    eventsList.innerHTML = '';

    if (routeNodesWrap) {
      routeNodesWrap.innerHTML = '';
      CEREMONIES.forEach((_, idx) => {
        const dot = document.createElement('span');
        dot.className = idx === 0 ? 'route-dot is-active' : 'route-dot';
        dot.dataset.step = String(idx);
        routeNodesWrap.appendChild(dot);
      });
      routeDots = Array.from(routeNodesWrap.querySelectorAll('.route-dot'));
    }

    CEREMONIES.forEach((ev, idx) => {
      const displayDate = ev.usesMainDate ? dateParts.fullLabel : ev.date;
      const displayVenue = ev.usesMainDate ? stateConfig.mainVenue : ev.venue;
      const mapsUrl = `https://maps.google.com/?q=${encodeURIComponent(ev.mapQuery || displayVenue)}`;
      const calUrl = buildCalendarUrl(ev, dateParts);

      const card = document.createElement('article');
      card.className = 'scroll-event-card';
      card.innerHTML = `
        <svg class="scroll-crescent scroll-crescent-left" viewBox="0 0 24 22" fill="currentColor" aria-hidden="true">
          <path d="M4 4a9 9 0 0 0 16 0 7 7 0 0 1-16 0Zm8 11v6h2v-6h-2Z" />
        </svg>
        <svg class="scroll-crescent scroll-crescent-right" viewBox="0 0 24 22" fill="currentColor" aria-hidden="true">
          <path d="M4 4a9 9 0 0 0 16 0 7 7 0 0 1-16 0Zm8 11v6h2v-6h-2Z" />
        </svg>

        <div class="scroll-rod" aria-hidden="true"></div>

        <div class="scroll-side-tassel scroll-tassel-left" aria-hidden="true">
          <span class="tassel-cord"></span>
          <span class="tassel-pearl"></span>
          <span class="tassel-bell"></span>
          <span class="tassel-silk"></span>
        </div>
        <div class="scroll-side-tassel scroll-tassel-right" aria-hidden="true">
          <span class="tassel-cord"></span>
          <span class="tassel-pearl"></span>
          <span class="tassel-bell"></span>
          <span class="tassel-silk"></span>
        </div>

        <div class="scroll-body">
          <div class="scroll-inner-border">
            <p class="scroll-event-num">EVENT ${idx + 1}</p>
            <h3 class="scroll-event-title">${ev.title}</h3>
            <p class="scroll-event-desc">${ev.desc}</p>
            <div class="scroll-mini-divider" aria-hidden="true">❖</div>
            <div class="scroll-meta-list">
              <span>📅 ${displayDate}</span>
              <span>🕰️ ${ev.time}</span>
              <span>📍 ${displayVenue}</span>
            </div>
            <div class="scroll-actions">
              <a class="btn-gold-solid" href="${mapsUrl}" target="_blank" rel="noopener noreferrer">
                GET DIRECTIONS
              </a>
              <a class="btn-gold-outline" href="${calUrl}" target="_blank" rel="noopener noreferrer">
                ADD TO CALENDAR
              </a>
            </div>
          </div>
        </div>

        <div class="scroll-rod" aria-hidden="true"></div>
        <div class="scroll-bottom-gem" aria-hidden="true"></div>
      `;
      eventsList.appendChild(card);
    });
  }

  let routeRafPending = false;
  let lastScrollY = window.scrollY;
  let driveTimeout = null;

  function updateRouteCarOnScroll() {
    routeRafPending = false;
    const rect = routeTimelineWrap.getBoundingClientRect();
    const viewMid = window.innerHeight * 0.45;
    const totalHeight = Math.max(1, rect.height - 100);
    const rawProgress = (viewMid - rect.top) / totalHeight;
    const clamped = Math.min(1, Math.max(0, rawProgress));

    const trackColHeight = routeTimelineWrap.offsetHeight - 138;
    const carTop = 20 + clamped * Math.max(0, trackColHeight);
    routeCar.style.top = `${carTop}px`;
    routeProgress.style.height = `${Math.max(6, clamped * 100)}%`;

    const activeIdx = Math.min(
      routeDots.length - 1,
      Math.round(clamped * (routeDots.length - 1))
    );
    routeDots.forEach((dot, idx) => {
      dot.classList.toggle('is-active', idx <= activeIdx);
    });
  }

  window.addEventListener(
    'scroll',
    () => {
      const currentY = window.scrollY;
      if (Math.abs(currentY - lastScrollY) > 1) {
        routeTimelineWrap.classList.toggle('is-reverse', currentY < lastScrollY);
        routeTimelineWrap.classList.add('is-driving');
        clearTimeout(driveTimeout);
        driveTimeout = window.setTimeout(() => {
          routeTimelineWrap.classList.remove('is-driving');
        }, 200);
        lastScrollY = currentY;
      }

      if (!routeRafPending) {
        routeRafPending = true;
        requestAnimationFrame(updateRouteCarOnScroll);
      }
    },
    { passive: true }
  );

  // ---------------------------------------------------------------------------
  // 7. GUEST RSVP FORM
  // ---------------------------------------------------------------------------
  const rsvpForm = document.getElementById('rsvp-form');
  const attendanceBtns = Array.from(document.querySelectorAll('.attendance-pill'));
  const attendingDetails = document.getElementById('attending-details');
  const guestCountGroup = document.getElementById('guest-count-group');
  const rsvpNameInput = document.getElementById('rsvp-name');
  const rsvpSubmitBtn = document.getElementById('rsvp-submit-btn');
  const rsvpConfirmation = document.getElementById('rsvp-confirmation');
  const rsvpSummaryText = document.getElementById('rsvp-summary-text');
  const rsvpEditBtn = document.getElementById('rsvp-edit-btn');
  const rsvpEventsGrid = document.getElementById('rsvp-events-grid');
  let allEventsCb = rsvpForm.querySelector('input[value="all"]');
  let eventCheckboxes = [];

  function formatShortRsvpDate(dateStr) {
    const parts = String(dateStr || '').trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0]} ${parts[1].slice(0, 3)}`;
    }
    return '';
  }

  function validateRsvpForm() {
    const hasName = rsvpNameInput.value.trim().length > 0;
    const hasEvents = !isAttending || eventCheckboxes.some((cb) => cb.checked);
    rsvpSubmitBtn.disabled = !(hasName && hasEvents);
  }

  function renderRsvpEvents() {
    if (!rsvpEventsGrid) return;
    const dateParts = parseDateParts(stateConfig.weddingDate);
    rsvpEventsGrid.innerHTML = '';

    const allLabel = document.createElement('label');
    allLabel.className = 'event-check-pill';
    allLabel.innerHTML = `<input type="checkbox" name="rsvpEvents" value="all" /><span>All Events</span>`;
    rsvpEventsGrid.appendChild(allLabel);
    allEventsCb = allLabel.querySelector('input');

    eventCheckboxes = [];
    CEREMONIES.forEach((ev, idx) => {
      const displayDate = ev.usesMainDate ? dateParts.fullLabel : ev.date;
      const shortDate = formatShortRsvpDate(displayDate);
      const labelText = ev.rsvpLabel || (shortDate ? `${ev.title} (${shortDate})` : ev.title);
      const checked = typeof ev.defaultChecked === 'boolean' ? ev.defaultChecked : idx === 0;
      const pill = document.createElement('label');
      pill.className = 'event-check-pill';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.name = 'rsvpEvents';
      input.value = ev.id || `event-${idx + 1}`;
      input.checked = checked;
      const span = document.createElement('span');
      span.textContent = labelText;
      pill.appendChild(input);
      pill.appendChild(span);
      rsvpEventsGrid.appendChild(pill);
      eventCheckboxes.push(input);
    });

    allEventsCb.checked = eventCheckboxes.length > 0 && eventCheckboxes.every((item) => item.checked);

    allEventsCb.addEventListener('change', () => {
      eventCheckboxes.forEach((cb) => {
        cb.checked = allEventsCb.checked;
      });
      validateRsvpForm();
    });

    eventCheckboxes.forEach((cb) => {
      cb.addEventListener('change', () => {
        allEventsCb.checked = eventCheckboxes.every((item) => item.checked);
        validateRsvpForm();
      });
    });

    validateRsvpForm();
  }

  let isAttending = true;
  let guestCount = 1;

  renderRsvpEvents();

  attendanceBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      isAttending = btn.dataset.attending === 'yes';
      attendanceBtns.forEach((b) => {
        const selected = b === btn;
        b.classList.toggle('is-selected', selected);
        b.setAttribute('aria-pressed', String(selected));
      });
      attendingDetails.hidden = !isAttending;
      guestCountGroup.hidden = !isAttending;
      validateRsvpForm();
    });
  });

  document.getElementById('guest-minus').addEventListener('click', () => {
    guestCount = Math.max(1, guestCount - 1);
    document.getElementById('guest-count-display').textContent = String(guestCount);
  });

  document.getElementById('guest-plus').addEventListener('click', () => {
    guestCount = Math.min(15, guestCount + 1);
    document.getElementById('guest-count-display').textContent = String(guestCount);
  });

  rsvpNameInput.addEventListener('input', validateRsvpForm);

  rsvpForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const guestName = rsvpNameInput.value.trim();
    const chosenTitles = eventCheckboxes
      .filter((cb) => cb.checked)
      .map((cb) => cb.parentElement.textContent.trim());

    if (isAttending) {
      rsvpSummaryText.textContent = `Dear ${guestName}, we look forward to welcoming your party of ${guestCount} for ${chosenTitles.join(', ')}.`;
    } else {
      rsvpSummaryText.textContent = `Dear ${guestName}, thank you for letting us know. You will be missed at our celebration.`;
    }
    rsvpForm.hidden = true;
    rsvpConfirmation.hidden = false;
  });

  rsvpEditBtn.addEventListener('click', () => {
    rsvpConfirmation.hidden = true;
    rsvpForm.hidden = false;
  });

  // ---------------------------------------------------------------------------
  // 8. INTERACTIVE VENUE MAP (LEAFLET + VECTOR FALLBACK)
  // ---------------------------------------------------------------------------
  const mapEl = document.getElementById('venue-map');
  const DEFAULT_MAP_VENUES = [
    {
      id: 'ghatsila',
      coords: [22.5858, 86.473],
      vectorPos: { x: 26, y: 52 },
      tooltip: 'Wedding · 22 Feb · Ghatsila',
      name: 'JN Palace, Ghatsila',
      address: 'JN Palace, Ghatsila, East Singhbhum',
      events: ['Wedding: Mon, 22 Feb 2027 | 7:00 PM'],
      directionsUrl: 'https://maps.google.com/?q=JN+Palace,+Ghatsila',
      mapViewUrl: 'https://www.openstreetmap.org/?mlat=22.5858&mlon=86.4730#map=14/22.5858/86.4730',
    },
    {
      id: 'kolkata',
      coords: [22.5784, 88.4586],
      vectorPos: { x: 74, y: 50 },
      tooltip: 'Reception · 24 Feb · Kolkata',
      name: 'Pride Plaza Hotel, Kolkata',
      address: 'Terminus Building, Action Area I, New Town, Kolkata 700156',
      events: ['Reception (Boubhat): Wed, 24 Feb 2027 | 7:00 PM'],
      directionsUrl: 'https://maps.google.com/?q=Pride+Plaza+Hotel,+Kolkata',
      mapViewUrl: 'https://www.openstreetmap.org/?mlat=22.5784&mlon=88.4586#map=14/22.5784/88.4586',
    },
  ];
  const MAP_VENUES =
    Array.isArray(EXT_CONFIG.mapVenues) && EXT_CONFIG.mapVenues.length
      ? EXT_CONFIG.mapVenues
      : DEFAULT_MAP_VENUES;

  function buildPopupHtml(venue) {
    const items = venue.events.map((ev) => `<li>• ${ev}</li>`).join('');
    return `
      <div class="map-popup-content">
        <h4>${venue.name}</h4>
        <p>${venue.address}</p>
        <ul class="map-popup-events">${items}</ul>
        <div class="map-popup-links">
          <a class="map-link-primary" href="${venue.directionsUrl}" target="_blank" rel="noopener noreferrer">Get Directions</a>
          <a class="map-link-secondary" href="${venue.mapViewUrl}" target="_blank" rel="noopener noreferrer">View on Map</a>
        </div>
      </div>
    `;
  }

  function mountVectorKolkataMap() {
    let zoom = 1;
    mapEl.innerHTML = `
      <div class="vector-map-canvas">
        <div class="vector-zoom-controls">
          <button type="button" class="vector-zoom-btn" id="vec-zoom-in" aria-label="Zoom in">+</button>
          <button type="button" class="vector-zoom-btn" id="vec-zoom-out" aria-label="Zoom out">−</button>
        </div>
        <div class="vector-map-stage" id="vector-map-stage">
          <svg viewBox="0 0 500 320" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
            <rect width="500" height="320" fill="#f6f0e3" />
            <path d="M130 166 Q250 118 370 160" stroke="#c69237" stroke-width="2.5" stroke-dasharray="6 4" fill="none" />
            <text x="130" y="210" text-anchor="middle" fill="#780b1c" font-size="11" font-family="'Quicksand', sans-serif">Ghatsila (Wedding)</text>
            <text x="370" y="210" text-anchor="middle" fill="#780b1c" font-size="11" font-family="'Quicksand', sans-serif">Kolkata (Reception)</text>
          </svg>
        </div>
        <div class="vector-popup-card" id="vector-popup-card" hidden></div>
      </div>
    `;

    const stage = document.getElementById('vector-map-stage');
    const popupCard = document.getElementById('vector-popup-card');

    MAP_VENUES.forEach((v) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vector-pin-btn';
      btn.style.left = `${v.vectorPos.x}%`;
      btn.style.top = `${v.vectorPos.y}%`;
      btn.innerHTML = `
        <span class="vector-pin-label">${v.tooltip}</span>
        <span class="pin-marker-dot"></span>
      `;
      btn.addEventListener('click', () => {
        popupCard.innerHTML = `<button type="button" class="vector-popup-close" aria-label="Close">×</button>${buildPopupHtml(v)}`;
        popupCard.hidden = false;
        popupCard.querySelector('.vector-popup-close').addEventListener('click', () => {
          popupCard.hidden = true;
        });
      });
      stage.appendChild(btn);
    });

    document.getElementById('vec-zoom-in').addEventListener('click', () => {
      zoom = Math.min(1.6, zoom + 0.18);
      stage.style.transform = `scale(${zoom})`;
    });
    document.getElementById('vec-zoom-out').addEventListener('click', () => {
      zoom = Math.max(0.85, zoom - 0.18);
      stage.style.transform = `scale(${zoom})`;
    });
  }

  function initVenueMap() {
    if (typeof window.L === 'undefined') {
      mountVectorKolkataMap();
      return;
    }

    try {
      const map = window.L.map(mapEl, {
        center: [22.582, 87.465],
        zoom: 7,
        zoomControl: false,
        scrollWheelZoom: false,
      });
      window.L.control.zoom({ position: 'bottomleft' }).addTo(map);

      const bounds = window.L.latLngBounds(MAP_VENUES.map((v) => v.coords));
      const fitVenueBounds = () => {
        const isNarrow = mapEl.clientWidth < 360;
        map.fitBounds(bounds, {
          paddingTopLeft: isNarrow ? [52, 54] : [68, 60],
          paddingBottomRight: isNarrow ? [52, 54] : [68, 56],
          maxZoom: isNarrow ? 7 : 8,
        });
      };
      fitVenueBounds();

      const tiles = window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap',
        maxZoom: 18,
      });

      let tileErrors = 0;
      tiles.on('tileerror', () => {
        tileErrors += 1;
        if (tileErrors >= 3) {
          map.remove();
          mountVectorKolkataMap();
        }
      });
      tiles.addTo(map);

      MAP_VENUES.forEach((v) => {
        const icon = window.L.divIcon({
          className: 'custom-maroon-pin',
          html: '<div class="pin-marker-dot"></div>',
          iconSize: [24, 24],
          iconAnchor: [12, 24],
        });

        const marker = window.L.marker(v.coords, { icon }).addTo(map);
        marker.bindTooltip(v.tooltip, {
          permanent: true,
          direction: v.id === 'ghatsila' ? 'top' : 'bottom',
          offset: v.id === 'ghatsila' ? [12, -26] : [-12, 8],
          className: 'venue-tooltip',
        });
        marker.bindPopup(buildPopupHtml(v), {
          autoPanPaddingTopLeft: [18, 18],
          autoPanPaddingBottomRight: [18, 18],
          maxWidth: 265,
        });
      });

      if (typeof ResizeObserver !== 'undefined') {
        let lastW = mapEl.clientWidth;
        const ro = new ResizeObserver(() => {
          if (Math.abs(mapEl.clientWidth - lastW) > 4) {
            lastW = mapEl.clientWidth;
            map.invalidateSize();
            fitVenueBounds();
          }
        });
        ro.observe(mapEl);
      }
    } catch {
      mountVectorKolkataMap();
    }
  }

  initVenueMap();

  // ---------------------------------------------------------------------------
  // 9. SCROLL REVEAL & CUSTOMIZE TEMPLATE MODAL
  // ---------------------------------------------------------------------------
  const revealTargets = document.querySelectorAll('.reveal-on-scroll');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  function applyConfigToDom() {
    const dateParts = parseDateParts(stateConfig.weddingDate);
    const groomFirst = stateConfig.groomName.trim().split(/\s+/)[0] || 'Ankan';
    const brideFirst = stateConfig.brideName.trim().split(/\s+/)[0] || 'Silky';

    const bindings = {
      groomName: stateConfig.groomName,
      brideName: stateConfig.brideName,
      groomParents: stateConfig.groomParents,
      brideParents: stateConfig.brideParents,
      groomParentsShort: stateConfig.groomParents,
      brideParentsShort: stateConfig.brideParents,
      mainVenue: stateConfig.mainVenue,
      hashtag: stateConfig.hashtag,
      groomFirst,
      brideFirst,
    };

    Object.entries(bindings).forEach(([key, val]) => {
      document.querySelectorAll(`[data-field="${key}"]`).forEach((el) => {
        el.textContent = val;
      });
    });

    if (stateConfig.pageTitle) {
      document.title = stateConfig.pageTitle;
    } else {
      document.title = `${groomFirst} & ${brideFirst} — Bengali Royal Wedding Invitation`;
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && stateConfig.metaDescription) {
      metaDesc.setAttribute('content', stateConfig.metaDescription);
    }

    const groomImg = document.getElementById('groom-photo-img');
    if (groomImg && stateConfig.groomPhoto) {
      groomImg.src = stateConfig.groomPhoto;
      groomImg.alt = `The Groom ${stateConfig.groomName}`;
    }
    const brideImg = document.getElementById('bride-photo-img');
    if (brideImg && stateConfig.bridePhoto) {
      brideImg.src = stateConfig.bridePhoto;
      brideImg.alt = `The Bride ${stateConfig.brideName}`;
    }

    const quoteEl = document.querySelector('.couple-quote');
    if (quoteEl && stateConfig.coupleQuote) quoteEl.textContent = stateConfig.coupleQuote;

    const mantraEl = document.querySelector('.door-top-mantra');
    if (mantraEl) mantraEl.textContent = stateConfig.topMantra;
    const leftDoorEl = document.querySelector('.door-emboss-left .door-script-word');
    if (leftDoorEl) leftDoorEl.textContent = stateConfig.leftDoorWord;
    const rightDoorEl = document.querySelector('.door-emboss-right .door-script-word');
    if (rightDoorEl) rightDoorEl.textContent = stateConfig.rightDoorWord;
    const tapLabelEl = document.querySelector('.door-tap-cta .tap-label');
    if (tapLabelEl) tapLabelEl.textContent = stateConfig.tapLabel;
    const eyebrowEl = document.querySelector('.hero-eyebrow');
    if (eyebrowEl) eyebrowEl.textContent = stateConfig.eyebrow;

    document.getElementById('reveal-weekday').textContent = dateParts.weekday;
    document.getElementById('reveal-day').textContent = dateParts.day;
    document.getElementById('reveal-month-year').textContent = dateParts.monthYear;
    document.getElementById('footer-date-text').textContent = `${dateParts.shortLabel} • ${stateConfig.footerPrimaryLabel}`;
    document.getElementById('wax-monogram-text').textContent = `${groomFirst[0] || 'A'} & ${brideFirst[0] || 'S'}`;

    const footerThanks = document.getElementById('footer-thanks-text');
    if (footerThanks) footerThanks.textContent = stateConfig.footerThanks;
    const footerSecondary = document.getElementById('footer-secondary-event');
    if (footerSecondary) {
      footerSecondary.textContent = stateConfig.footerSecondaryLine;
      footerSecondary.hidden = !stateConfig.footerSecondaryLine;
    }
    const footerBrand = document.getElementById('footer-brand-text');
    if (footerBrand) footerBrand.textContent = stateConfig.footerBrand;

    renderCeremonies();
    renderRsvpEvents();
    updateRouteCarOnScroll();
    if (isRevealed) updateCountdownTick();
  }

  const customizeModal = document.getElementById('customize-modal');
  const customizeForm = document.getElementById('customize-form');

  function syncCustomizeInputs() {
    document.getElementById('cust-groom').value = stateConfig.groomName;
    document.getElementById('cust-bride').value = stateConfig.brideName;
    document.getElementById('cust-groom-parents').value = stateConfig.groomParents;
    document.getElementById('cust-bride-parents').value = stateConfig.brideParents;
    document.getElementById('cust-date').value = stateConfig.weddingDate;
    document.getElementById('cust-venue').value = stateConfig.mainVenue;
    document.getElementById('cust-hashtag').value = stateConfig.hashtag;
  }

  const customizeBtn = document.getElementById('customize-btn');
  if (customizeBtn && customizeModal) {
    customizeBtn.addEventListener('click', () => {
      syncCustomizeInputs();
      customizeModal.hidden = false;
    });
  }

  document.getElementById('customize-close').addEventListener('click', () => {
    customizeModal.hidden = true;
  });

  customizeModal.addEventListener('click', (e) => {
    if (e.target === customizeModal) customizeModal.hidden = true;
  });

  customizeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    stateConfig = {
      groomName: document.getElementById('cust-groom').value.trim() || DEFAULT_CONFIG.groomName,
      brideName: document.getElementById('cust-bride').value.trim() || DEFAULT_CONFIG.brideName,
      groomParents:
        document.getElementById('cust-groom-parents').value.trim() || DEFAULT_CONFIG.groomParents,
      brideParents:
        document.getElementById('cust-bride-parents').value.trim() || DEFAULT_CONFIG.brideParents,
      weddingDate: document.getElementById('cust-date').value || DEFAULT_CONFIG.weddingDate,
      mainVenue: document.getElementById('cust-venue').value.trim() || DEFAULT_CONFIG.mainVenue,
      hashtag: document.getElementById('cust-hashtag').value.trim() || DEFAULT_CONFIG.hashtag,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateConfig));
    } catch {
      // Ignore storage error
    }
    applyConfigToDom();
    customizeModal.hidden = true;
  });

  document.getElementById('cust-reset-btn').addEventListener('click', () => {
    stateConfig = { ...DEFAULT_CONFIG };
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    syncCustomizeInputs();
    applyConfigToDom();
    customizeModal.hidden = true;
  });

  applyConfigToDom();
})();

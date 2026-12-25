(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 0 · 7-Layer Floating Hero Cluster (V3 Open Async Float Default · ?hero=v2 / ?hero=v1 preserved) ── */
  const heroCluster = document.getElementById('hero-cluster');
  const heroMode = new URLSearchParams(window.location.search).get('hero') || 'v3';
  if (heroCluster) {
    if (heroMode === 'v1') {
      const v1Tpl = document.getElementById('hero-v1-tpl');
      if (v1Tpl) {
        heroCluster.classList.remove('hero-v3', 'hero-v2');
        heroCluster.innerHTML = v1Tpl.innerHTML;
      }
    } else if (heroMode === 'v2') {
      heroCluster.classList.remove('hero-v3');
      heroCluster.classList.add('hero-v2');
    }
  }
  const heroSpreadBtn = document.getElementById('hero-spread-btn');
  const heroSpreadTxt = document.getElementById('hero-spread-txt');
  let heroSpread = false;
  function setHeroSpread(next) {
    heroSpread = next;
    heroCluster?.classList.toggle('is-spread', heroSpread);
    heroCluster?.setAttribute('aria-pressed', String(heroSpread));
    heroSpreadBtn?.classList.toggle('is-spread', heroSpread);
    heroSpreadBtn?.setAttribute('aria-pressed', String(heroSpread));
    if (heroSpreadTxt) heroSpreadTxt.textContent = heroSpread ? 'Stack together' : 'Spread modules';
  }
  if (heroCluster && !heroCluster.classList.contains('hero-v3')) {
    heroCluster.setAttribute('role', 'button');
    heroCluster.setAttribute('tabindex', '0');
    heroCluster.setAttribute('aria-pressed', 'false');
    heroCluster.addEventListener('click', () => setHeroSpread(!heroSpread));
    heroCluster.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setHeroSpread(!heroSpread); }
    });
  }
  heroSpreadBtn?.addEventListener('click', () => setHeroSpread(!heroSpread));

  /* ── 1 · Split-Word Blur-Rise Reveal ── */
  const splitEls = [...document.querySelectorAll('[data-split-words]')];
  splitEls.forEach(el => {
    const lines = el.innerHTML.trim().split(/<br\s*\/?>/i);
    let idx = 0;
    el.innerHTML = lines.map(line =>
      line.trim().split(/\s+/).map(word => {
        const d = (idx++ * 0.065).toFixed(3);
        return `<span class="w-wrap"><span class="w-inner" style="--d:${d}s">${word}</span></span>`;
      }).join(' ')
    ).join('<br>');
  });
  const splitObs = new IntersectionObserver(entries => {
    entries.forEach(ent => {
      if (ent.isIntersecting) { ent.target.classList.add('is-live'); splitObs.unobserve(ent.target); }
    });
  }, { threshold: 0.12 });
  splitEls.forEach(el => splitObs.observe(el));

  /* ── 2 · Scroll-Scrubbed Character Light-Up ── */
  const scrubBlocks = [...document.querySelectorAll('[data-scrub]')].map(el => {
    const text = el.textContent.trim().replace(/\s+/g, ' ');
    el.innerHTML = [...text].map(ch => ch === ' ' ? ' ' : `<span class="sc-char">${ch}</span>`).join('');
    return { el, chars: [...el.querySelectorAll('.sc-char')] };
  });

  /* ── 3 · Generic Scroll Reveals ── */
  const revObs = new IntersectionObserver(entries => {
    entries.forEach(ent => {
      if (ent.isIntersecting) { ent.target.classList.add('is-in'); revObs.unobserve(ent.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => revObs.observe(el));

  /* ── 4 · Seam-Free 01–07 Continuous Looping Magnetic Merge + Subtle Seam Glows ── */
  const snapSec = document.getElementById('snap');
  const snapBoard = document.getElementById('snap-board');
  const snapPieces = [...document.querySelectorAll('.snap-board .pc')];
  const snapSeams = document.getElementById('snap-seams');
  const snapToggle = document.getElementById('snap-toggle');
  const snapToggleTxt = document.getElementById('snap-toggle-txt');
  const snapWord = document.getElementById('snap-word');

  if (snapBoard && snapPieces.length) {
    const SNAP_LOOP = 5800; // continuous loop: split -> magnetic snap + seam glow -> hold -> split
    const easeInOut = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    const easeInCubic = t => t * t * t;
    let snapStart = performance.now();
    let snapInView = true;
    let snapCurrentP = 0;

    new IntersectionObserver(entries => {
      snapInView = entries[0].isIntersecting;
      if (snapInView) snapStart = performance.now();
    }, { threshold: 0.12 }).observe(snapSec || snapBoard);

    function applySnap(p, seamGlow) {
      snapCurrentP = Math.max(0, Math.min(1, p));
      const spread = 1 - snapCurrentP;
      snapPieces.forEach(pc => {
        const dx = parseFloat(pc.dataset.x || 0) * spread;
        const dy = parseFloat(pc.dataset.y || 0) * spread;
        const dr = parseFloat(pc.dataset.r || 0) * spread;
        pc.style.transform = `translate3d(${dx.toFixed(2)}%, ${dy.toFixed(2)}%, 0) rotate(${dr.toFixed(2)}deg)`;
      });
      const snapped = snapCurrentP > 0.92;
      snapBoard.classList.toggle('is-snapped', snapped);
      if (snapSeams) snapSeams.style.opacity = Math.max(0, Math.min(1, seamGlow)).toFixed(3);
      if (snapToggleTxt) snapToggleTxt.textContent = snapped ? 'Split apart' : 'Snap together';
      if (snapWord) snapWord.style.transform = `translate(-50%, -50%) scale(${(1.06 - snapCurrentP * 0.08).toFixed(3)})`;
    }

    // Clicking the centered button jumps cleanly into the opposite phase and lets the loop continue smoothly
    snapToggle?.addEventListener('click', () => {
      const wantSplit = snapCurrentP > 0.5;
      // Jump straight to start of pull-apart (4150ms) or start of snap-in (1050ms)
      snapStart = performance.now() - (wantSplit ? 4150 : 1050);
    });

    function tickSnap(now) {
      if (snapInView || reduced) {
        const t = typeof window.__snapT === 'number'
          ? window.__snapT
          : (reduced ? 2400 : (now - snapStart) % SNAP_LOOP);

        let p = 0;
        let seamGlow = 0;

        if (t < 1050) {
          // Hold detached
          p = 0;
          seamGlow = 0;
        } else if (t < 2050) {
          // Approach then magnetic pull-in acceleration
          const u = (t - 1050) / 1000;
          p = u < 0.72 ? easeInOut(u / 0.72) * 0.74 : 0.74 + 0.26 * easeInCubic((u - 0.72) / 0.28);
          seamGlow = p > 0.96 ? (p - 0.96) / 0.04 * 0.85 : 0;
        } else if (t < 4150) {
          // Snapped together — soft magnetic light shimmer along every seam
          p = 1;
          const u = (t - 2050) / 2100;
          if (u < 0.14) seamGlow = 0.85 + 0.15 * (u / 0.14); // soft impact flare
          else seamGlow = 0.52 + 0.16 * Math.cos(((u - 0.14) / 0.86) * Math.PI * 1.5); // gentle ambient seam light
        } else if (t < 5050) {
          // Smoothly separate back out
          const u = easeInOut((t - 4150) / 900);
          p = 1 - u;
          seamGlow = Math.max(0, 0.45 * (1 - u * 4));
        } else {
          p = 0;
          seamGlow = 0;
        }
        applySnap(p, seamGlow);
      }
      requestAnimationFrame(tickSnap);
    }
    requestAnimationFrame(tickSnap);
  }

  /* ── 4B · Magnetic Snap-to-Flush Animation (Approach → Sudden Pull → Blue Seam Flash → Camera Pull-Back) ── */
  const magBlock = document.getElementById('mag-snap-block');
  const magCamera = document.getElementById('mag-camera');
  const magRig = document.getElementById('mag-rig');
  const magSide = document.getElementById('mag-mod-side');
  const magBeam = document.getElementById('mag-seam-beam');
  const magReplayBtn = document.getElementById('mag-replay-btn');

  if (magCamera && magRig && magSide) {
    const CYCLE_MS = 4500;
    const easeInOut = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
    let magStart = performance.now();
    let magInView = true;

    const magObs = new IntersectionObserver(entries => {
      magInView = entries[0].isIntersecting;
      if (magInView) magStart = performance.now();
    }, { threshold: 0.15 });
    if (magBlock) magObs.observe(magBlock);

    magReplayBtn?.addEventListener('click', () => {
      magStart = performance.now();
    });

    function renderMagSnap(now) {
      if (magInView || reduced) {
        const elapsed = reduced ? 3200 : (now - magStart) % CYCLE_MS;
        let gapPct = 52;
        let zoomProg = 1;
        let beamAlpha = 0;
        let beamScaleY = 0.2;
        let locked = false;

        if (elapsed < 160) {
          gapPct = 52;
          zoomProg = 1;
        } else if (elapsed < 1160) {
          const t = easeInOut((elapsed - 160) / 1000);
          gapPct = 52 - (52 - 14) * t;
          zoomProg = 1;
        } else if (elapsed < 1320) {
          const t = (elapsed - 1160) / 160;
          gapPct = 14 * (1 - t * t * t);
          zoomProg = 1;
        } else if (elapsed < 1720) {
          const t = (elapsed - 1320) / 400;
          gapPct = t < 0.2 ? Math.sin((t / 0.2) * Math.PI) * 1.1 : 0;
          zoomProg = 1;
          locked = true;
          beamAlpha = t < 0.16 ? t / 0.16 : Math.max(0, 1 - (t - 0.16) / 0.84);
          beamScaleY = Math.min(1, 0.25 + t * 2.2);
        } else if (elapsed < 2850) {
          const t = easeOutCubic((elapsed - 1720) / 1130);
          gapPct = 0;
          zoomProg = 1 - t;
          locked = true;
        } else if (elapsed < 4100) {
          gapPct = 0;
          zoomProg = 0;
          locked = true;
        } else {
          const t = easeInOut((elapsed - 4100) / 400);
          gapPct = 52 * t;
          zoomProg = t;
        }

        const isMobile = window.innerWidth <= 960;
        const maxScale = isMobile ? 1.62 : 1.92;
        const scale = 1 + (maxScale - 1) * zoomProg;
        const panX = -(20.99 + 0.075 * gapPct) * zoomProg;

        magSide.style.transform = `translate3d(${gapPct.toFixed(2)}%, 0, 0)`;
        magCamera.style.transform = `scale(${scale.toFixed(4)}) translate3d(${panX.toFixed(2)}%, 0, 0)`;
        if (magBeam) {
          magBeam.style.opacity = beamAlpha.toFixed(3);
          magBeam.style.transform = `translateX(-50%) scaleY(${beamScaleY.toFixed(3)})`;
        }
        magRig.classList.toggle('is-locked', locked);
      }
      requestAnimationFrame(renderMagSnap);
    }
    requestAnimationFrame(renderMagSnap);
  }

  /* ── 4C · 2.4G Single-Receiver × 6 Wireless Modules Automatic Synchronized Pulse ── */
  const syncCanvas = document.getElementById('sync-24g-canvas');
  const syncNodes = [...document.querySelectorAll('#sync-nodes-grid .sync-node')];
  const rfPulses = [...document.querySelectorAll('.sync-routes-svg .rf-pulse')];

  if (syncCanvas && syncNodes.length) {
    const pulseMeta = rfPulses.map(path => {
      const len = path.getTotalLength ? path.getTotalLength() : 280;
      const dash = Math.max(30, Math.round(len * 0.18));
      path.style.strokeDasharray = `${dash} ${Math.ceil(len + dash + 40)}`;
      path.style.strokeDashoffset = `${dash}`;
      return { len, dash };
    });

    let pulseRunning = false;
    function fire24gPulse() {
      if (pulseRunning) return;
      pulseRunning = true;
      syncCanvas.classList.add('is-tx');

      const start = performance.now();
      const travelMs = 380;
      (function animRoute(ts) {
        const t = Math.min(1, (ts - start) / travelMs);
        rfPulses.forEach((path, i) => {
          const { len, dash } = pulseMeta[i];
          const offset = dash - (len + dash) * t;
          path.style.opacity = t < 0.9 ? '1' : String((1 - t) / 0.1);
          path.style.strokeDashoffset = offset.toFixed(1);
        });
        if (t < 1) {
          requestAnimationFrame(animRoute);
        } else {
          rfPulses.forEach(p => { p.style.opacity = '0'; });
          syncNodes.forEach(n => n.classList.add('is-flash'));
          setTimeout(() => {
            syncNodes.forEach(n => n.classList.remove('is-flash'));
            syncCanvas.classList.remove('is-tx');
            pulseRunning = false;
          }, 780);
        }
      })(start);
    }

    setTimeout(fire24gPulse, 400);
    setInterval(fire24gPulse, 2300);
  }

  /* ── 4D · Every Corner Considered — Horizontal Drag & Swipe Detail Carousel ── */
  const dcTrack = document.getElementById('dc-track');
  const dcPrev = document.getElementById('dc-prev');
  const dcNext = document.getElementById('dc-next');
  const dcBar = document.getElementById('dc-progress-bar');

  if (dcTrack) {
    function updateDcNav() {
      const maxScroll = Math.max(1, dcTrack.scrollWidth - dcTrack.clientWidth);
      const ratio = dcTrack.scrollLeft / maxScroll;
      if (dcBar) dcBar.style.width = `${Math.max(18, Math.min(100, 18 + ratio * 82)).toFixed(1)}%`;
      if (dcPrev) dcPrev.disabled = dcTrack.scrollLeft <= 6;
      if (dcNext) dcNext.disabled = dcTrack.scrollLeft >= maxScroll - 6;
    }

    const stepCard = dir => {
      const card = dcTrack.querySelector('.dc-card');
      const step = card ? card.getBoundingClientRect().width + 24 : 380;
      dcTrack.scrollBy({ left: dir * step, behavior: 'smooth' });
    };
    dcPrev?.addEventListener('click', () => stepCard(-1));
    dcNext?.addEventListener('click', () => stepCard(1));
    dcTrack.addEventListener('scroll', updateDcNav, { passive: true });
    window.addEventListener('resize', updateDcNav, { passive: true });

    // Smooth mouse click-and-drag horizontal panning on desktop
    let dragging = false, dragStartX = 0, dragStartLeft = 0;
    dcTrack.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch') return;
      dragging = true;
      dragStartX = e.clientX;
      dragStartLeft = dcTrack.scrollLeft;
      dcTrack.classList.add('is-drag');
      dcTrack.setPointerCapture(e.pointerId);
    });
    dcTrack.addEventListener('pointermove', e => {
      if (!dragging) return;
      dcTrack.scrollLeft = dragStartLeft - (e.clientX - dragStartX);
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      dcTrack.classList.remove('is-drag');
    };
    dcTrack.addEventListener('pointerup', endDrag);
    dcTrack.addEventListener('pointercancel', endDrag);

    updateDcNav();
  }

  /* ── 5 · Unified Scroll Frame & Mobile Hardware-Centered Ghost Words (Zero Horizontal Drift) ── */
  let rafId = 0;
  function onScrollFrame() {
    rafId = 0;
    const vh = window.innerHeight || 900;
    scrubBlocks.forEach(({ el, chars }) => {
      const r = el.getBoundingClientRect();
      const prog = Math.max(0, Math.min(1, (vh * 0.82 - r.top) / (vh * 0.56 + r.height * 0.35)));
      const lit = Math.round(prog * chars.length);
      for (let i = 0; i < chars.length; i++) chars[i].classList.toggle('is-on', i < lit);
    });
  }
  window.addEventListener('scroll', () => {
    if (!rafId) rafId = requestAnimationFrame(onScrollFrame);
  }, { passive: true });
  onScrollFrame();

  const ghostWords = [...document.querySelectorAll('.ghost-word[data-gw-target]')];
  function alignGhostWords() {
    const isMob = window.innerWidth <= 768;
    ghostWords.forEach(gw => {
      const sel = isMob ? gw.dataset.gwTarget : gw.dataset.gwDesktopTarget;
      if (!sel) {
        gw.style.removeProperty('--gw-top');
        return;
      }
      const sec = gw.parentElement;
      const target = sec?.querySelector(sel);
      if (!sec || !target) return;
      // Walk offsetTop relative to sec so CSS transform (e.g. .reveal translateY(24px)) never skews centering
      let y = 0, el = target;
      while (el && el !== sec) {
        y += el.offsetTop;
        el = el.offsetParent;
      }
      const h = target.offsetHeight;
      if (!h) return;
      gw.style.setProperty('--gw-top', `${Math.round(y + h * 0.5)}px`);
    });
  }
  alignGhostWords();
  window.addEventListener('resize', alignGhostWords, { passive: true });
  window.addEventListener('load', alignGhostWords);
  document.fonts?.ready?.then(alignGhostWords);
  if (typeof ResizeObserver !== 'undefined') {
    const gwRo = new ResizeObserver(alignGhostWords);
    ghostWords.forEach(gw => {
      const sec = gw.parentElement;
      const tMob = sec?.querySelector(gw.dataset.gwTarget);
      const tDesk = gw.dataset.gwDesktopTarget ? sec?.querySelector(gw.dataset.gwDesktopTarget) : null;
      if (sec) gwRo.observe(sec);
      if (tMob) gwRo.observe(tMob);
      if (tDesk && tDesk !== tMob) gwRo.observe(tDesk);
    });
  }

  /* ── 6 · E-Ink Bar (Real Current Local Time + 100% Transparent Buttons) ── */
  const einkOrder = ['ps', 'fig', 'vs', 'nt'];
  const einkData = {
    ps:  { sc: '[PS] ⌘+J Layer · B Brush',    task: '● Retouch Hero Shot' },
    fig: { sc: '[FIG] ⇧+A Auto Layout · F',   task: '● Design System v3' },
    vs:  { sc: '[VS] ⌘+P File · ⌘+⇧+F Find',  task: '● Ship USB-C Driver' },
    nt:  { sc: '[NT] / Heading · ⌘+K Search', task: '● Finish Q4 Deck' },
  };
  let einkIdx = 0, pomoPaused = false, pomoSec = 24 * 60 + 59;
  const esScreen = document.getElementById('eink-screen');
  const esSc = document.getElementById('es-shortcuts');
  const esTask = document.getElementById('es-task');
  const esTimer = document.getElementById('es-timer');
  const esFill = document.getElementById('es-fill');
  const esClock = document.getElementById('es-clock');
  const emzZoom = document.getElementById('eink-mobile-zoom');
  const emzSc = document.getElementById('emz-shortcuts');
  const emzTask = document.getElementById('emz-task');
  const emzTimer = document.getElementById('emz-timer');
  const emzFill = document.getElementById('emz-fill');
  const emzClock = document.getElementById('emz-clock');

  function updateLocalClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    if (esClock) esClock.textContent = `${hh}:${mm} · Sync 12m`;
    if (emzClock) emzClock.innerHTML = `${hh}:${mm}<br>Sync 12m`;
  }
  updateLocalClock();

  function setEinkApp(key) {
    einkIdx = Math.max(0, einkOrder.indexOf(key));
    document.querySelectorAll('#eink-tabs .bare-tab').forEach(b => b.classList.toggle('is-on', b.dataset.app === key));
    const d = einkData[key];
    if (!d || !esScreen) return;
    esScreen.classList.add('is-flash');
    emzZoom?.classList.add('is-flash');
    setTimeout(() => {
      esSc.textContent = d.sc;
      esTask.textContent = d.task;
      if (emzSc) emzSc.textContent = d.sc;
      if (emzTask) emzTask.textContent = d.task;
      esScreen.classList.remove('is-flash');
      emzZoom?.classList.remove('is-flash');
    }, 105);
  }
  document.querySelectorAll('#eink-tabs .bare-tab').forEach(b => b.addEventListener('click', () => setEinkApp(b.dataset.app)));
  document.getElementById('eink-next-btn')?.addEventListener('click', () => setEinkApp(einkOrder[(einkIdx + 1) % einkOrder.length]));
  emzZoom?.addEventListener('click', () => setEinkApp(einkOrder[(einkIdx + 1) % einkOrder.length]));
  emzZoom?.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setEinkApp(einkOrder[(einkIdx + 1) % einkOrder.length]); }
  });
  document.getElementById('eink-play-btn')?.addEventListener('click', () => {
    pomoPaused = !pomoPaused;
    if (esScreen) {
      esScreen.classList.add('is-flash');
      emzZoom?.classList.add('is-flash');
      setTimeout(() => { esScreen.classList.remove('is-flash'); emzZoom?.classList.remove('is-flash'); }, 90);
    }
  });
  setInterval(() => {
    updateLocalClock();
    if (pomoPaused) return;
    pomoSec = pomoSec > 0 ? pomoSec - 1 : 25 * 60;
    const m = String(Math.floor(pomoSec / 60)).padStart(2, '0');
    const s = String(pomoSec % 60).padStart(2, '0');
    const pct = `${(((25 * 60 - pomoSec) / (25 * 60)) * 55 + 38).toFixed(1)}%`;
    if (esTimer) esTimer.textContent = `${m}:${s}`;
    if (esFill) esFill.style.width = pct;
    if (emzTimer) emzTimer.textContent = `${m}:${s}`;
    if (emzFill) emzFill.style.width = pct;
  }, 1000);

  /* ── 7 · Customizable LCD Deck (6 Clickable Apps · Live Rewritable Glass LCD Keys · Text & Visual Effect Stage) ── */
  const aiHardware = document.getElementById('hw-ai-live');
  const aiVoiceBtn = document.getElementById('ai-voice-btn');
  const aiSlotBtns = [...document.querySelectorAll('#hw-ai-live [data-slot]')];
  const aiAppTabs  = [...document.querySelectorAll('#ai-app-tabs .ai-app-btn')];
  const aiDemoBox  = document.getElementById('ai-demo-box');
  const aiDemoKey  = document.getElementById('ai-demo-key');
  const aiDemoApp  = document.getElementById('ai-demo-app');
  const aiTextStage = document.getElementById('ai-text-stage');
  const aiFxStage   = document.getElementById('ai-fx-stage');
  const aiDemoIn   = document.getElementById('ai-demo-in');
  const aiDemoOut  = document.getElementById('ai-demo-out');

  const LCD_ICONS = {
    code:      '<path d="M8 7L3 12l5 5M16 7l5 5-5 5M14 4l-4 16"/>',
    sparkle:   '<path d="M12 3l2.1 6.2L20.5 12l-6.4 2.8L12 21l-2.1-6.2L3.5 12l6.4-2.8z"/>',
    translate: '<path d="M4 6h10M9 4v2m-3 0c0 4.5 3 8 7 10m-1-10c-1 3.8-4 7.2-8 9.2M14 19l3.2-8 3.2 8m-5.4-2.5h4.4"/>',
    summary:   '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4.5" cy="6" r="1.2" fill="currentColor" stroke="none"/><circle cx="4.5" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="4.5" cy="18" r="1.2" fill="currentColor" stroke="none"/>',
    check:     '<path d="M4.5 12.5l5 5 10-11"/>',
    terminal:  '<path d="M4.5 7l5.5 5-5.5 5M12.5 17h7"/>',
    play:      '<polygon points="6,4.5 19.5,12 6,19.5" fill="currentColor" stroke="none"/>',
    bug:       '<rect x="8" y="8" width="8" height="10" rx="4"/><path d="M9.5 8V6.5a2.5 2.5 0 015 0V8M4 11h4M16 11h4M4.5 16H8M16 16h3.5"/>',
    git:       '<circle cx="7" cy="6" r="2.2"/><circle cx="7" cy="18" r="2.2"/><circle cx="17" cy="10" r="2.2"/><path d="M7 8.2v7.6M17 12.2c0 3.5-3.5 4.8-10 4.8"/>',
    search:    '<circle cx="10.5" cy="10.5" r="6"/><path d="M15.2 15.2L20 20"/>',
    split:     '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M12 4.5v15"/>',
    razor:     '<circle cx="6.5" cy="7" r="2.3"/><circle cx="6.5" cy="17" r="2.3"/><path d="M8.5 8.2L19.5 16M8.5 15.8L19.5 8"/>',
    ripple:    '<path d="M12 4v16M4 12h5.5M7 9.5L9.5 12 7 14.5M20 12h-5.5M17 9.5L14.5 12 17 14.5"/>',
    marker:    '<path d="M6.5 4.5h11v10.5L12 19.5 6.5 15z"/>',
    color:     '<circle cx="12" cy="8.5" r="4.2"/><circle cx="8.5" cy="14.8" r="4.2"/><circle cx="15.5" cy="14.8" r="4.2"/>',
    wave:      '<path d="M4 12v0M7.5 8v8M11 5v14M14.5 7v10M18 10v4M21 12v0"/>',
    exportIc:  '<path d="M12 15V4.5M8 8.5L12 4.5l4 4M4.5 14.5v3.5a2 2 0 002 2h11a2 2 0 002-2v-3.5"/>',
    layers:    '<polygon points="12,4 20.5,8.5 12,13 3.5,8.5"/><path d="M3.5 13l8.5 4.5 8.5-4.5M3.5 17l8.5 4.5 8.5-4.5"/>',
    brush:     '<path d="M18.5 4.5l-7.5 7.5a3.5 3.5 0 01-2.5 5.8c-1.8 0-3-1-3.5-2 1.2 0 2-.8 2-2a3 3 0 013-3l7.5-7.5z"/>',
    mask:      '<rect x="4" y="5" width="16" height="14" rx="2.5"/><circle cx="12" cy="12" r="3.8"/>',
    curves:    '<path d="M4.5 19.5h15M4.5 19.5v-15M5.5 18.5C9.5 18.5 11 12 13 9.5S16.5 5.5 19 5.5"/>',
    wand:      '<path d="M4.5 19.5L15 9M14 4.5l.8 2.2 2.2.8-2.2.8L14 10.5l-.8-2.2-2.2-.8 2.2-.8z"/>',
    sigma:     '<path d="M17.5 5.5H6.5l6 6.5-6 6.5h11"/>',
    filter:    '<path d="M4 5.5h16l-6.2 7.2V19l-3.6-1.8v-4.5z"/>',
    chart:     '<path d="M4.5 19.5h15M7 19.5v-6M12 19.5v-11M17 19.5v-8"/>',
    pivot:     '<rect x="4" y="4.5" width="16" height="15" rx="2"/><path d="M4 9.5h16M10 9.5v10"/>',
    dollar:    '<path d="M12 3.5v17M15.8 7.5c0-1.6-1.7-2.7-3.8-2.7s-3.8 1.1-3.8 2.7c0 3.6 7.6 1.8 7.6 5.8 0 1.8-1.7 3-3.8 3s-3.8-1.2-3.8-3"/>',
    freeze:    '<path d="M12 3.5v17M4.5 8l15 8M19.5 8l-15 8"/>',
    autolay:   '<rect x="4" y="5" width="4.5" height="14" rx="1"/><rect x="10" y="5" width="4.5" height="14" rx="1"/><rect x="16" y="5" width="4.5" height="14" rx="1"/>',
    comp:      '<polygon points="12,3.5 15.2,6.7 12,9.9 8.8,6.7"/><polygon points="12,14.1 15.2,17.3 12,20.5 8.8,17.3"/><polygon points="6.7,8.8 9.9,12 6.7,15.2 3.5,12"/><polygon points="17.3,8.8 20.5,12 17.3,15.2 14.1,12"/>',
    frame:     '<path d="M8 3.5v17M16 3.5v17M3.5 8h17M3.5 16h17"/>',
    align:     '<path d="M12 3.5v17"/><rect x="6" y="6.5" width="12" height="4" rx="1"/><rect x="8" y="13.5" width="8" height="4" rx="1"/>',
    proto:     '<circle cx="6.5" cy="12" r="2.5"/><path d="M9 12h9.5M15 8.5L18.5 12 15 15.5"/>',
  };
  const lcdSvg = name => `<svg class="ai-lcd-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LCD_ICONS[name] || LCD_ICONS.sparkle}</svg>`;

  const DECK_APPS = {
    claude: {
      name: 'Claude',
      voice: {
        label: 'AI Voice',
        mode: 'text',
        input: '"Refactor auth middleware and add retry logic"',
        output: 'Updated auth.ts with exponential backoff · 3 tests passing.',
      },
      keys: [
        { icon: 'code', label: 'Code', mode: 'text', input: 'Selected 42 lines in syncClient.ts', output: 'Converted callbacks to typed async/await with error guards.' },
        { icon: 'sparkle', label: 'Rewrite', mode: 'text', input: '"Just checking in if launch assets are done…"', output: '"Are Friday\'s Kickstarter launch assets ready to ship?"' },
        { icon: 'translate', label: 'Translate', mode: 'text', input: '"Snap modules on to share power wirelessly."', output: '"磁吸拼接即享一线共享供电，拆分后无线照常工作。"' },
        { icon: 'summary', label: 'Summary', mode: 'text', input: 'Design review notes · 1,240 words', output: '• 6 magnetic modules  • One 2.4G dongle  • Batch 01 ready' },
        { icon: 'check', label: 'Accept', mode: 'text', input: 'Pending diff · +18 / -6 lines in checkout.tsx', output: 'Applied cleanly to workspace and saved.' },
        { icon: 'terminal', label: 'Terminal', mode: 'text', input: '$ npm test -- --run', output: '14 passed (0.4s) · Zero errors.' },
      ],
    },
    vscode: {
      name: 'VS Code',
      voice: {
        label: 'AI Voice',
        mode: 'text',
        input: '"Explain why 2.4G reconnects after sleep"',
        output: 'USB selective suspend dropped HID polling—added wake guard.',
      },
      keys: [
        { icon: 'code', label: 'Format', mode: 'text', input: 'Prettier · syncDriver.ts', output: 'Formatted 218 lines · 0 lint warnings.' },
        { icon: 'play', label: 'Run', mode: 'text', input: '$ vitest run src/hid.spec.ts', output: '✓ 18 tests passed in 0.31s · Latency 1.4ms.' },
        { icon: 'bug', label: 'Debug', mode: 'text', input: 'Breakpoint hit · hid.ts:84', output: 'device.battery = 96% · pogoState = "LOCKED"' },
        { icon: 'git', label: 'Commit', mode: 'text', input: 'git commit -m "feat: 2.4G multi-sync"', output: '[main 4f91a2c] 3 files changed · Pushed cleanly.' },
        { icon: 'search', label: 'Search', mode: 'text', input: '⌘⇧F  "pogoPinVoltage"', output: '6 matches across firmware/power.c & docs/spec.md' },
        { icon: 'split', label: 'Split', mode: 'fx', fx: () => `
          <div class="fx-cap"><span>Side-by-side Diff</span><span class="fx-tag is-blue">2 Panes</span></div>
          <div class="fx-canvas"><div class="fx-card-mini">sync.ts</div><div class="fx-card-mini is-accent">sync.test.ts</div></div>` },
      ],
    },
    premiere: {
      name: 'Premiere',
      voice: {
        label: 'AI Voice',
        mode: 'text',
        input: '"Cut dead air and add markers on every beat"',
        output: 'Trimmed 14 silent pauses · Placed 8 beat markers on V1.',
      },
      keys: [
        { icon: 'razor', label: 'Razor', mode: 'fx', fx: () => `
          <div class="fx-cap"><span>Split at Playhead</span><span class="fx-tag is-amber">00:14:08</span></div>
          <div class="fx-timeline fx-cut-flash">
            <div class="fx-track-row"><span class="fx-trk-lbl">V1</span><div class="fx-clips"><div class="fx-clip fx-clip-v" style="flex:1.05">Hero_8K_A</div><div class="fx-clip fx-clip-v" style="flex:0.95">Hero_8K_B</div></div></div>
            <div class="fx-track-row"><span class="fx-trk-lbl">A1</span><div class="fx-clips"><div class="fx-clip fx-clip-a" style="flex:1">VO_Master.wav</div></div></div>
            <span class="fx-playhead"></span>
          </div>` },
        { icon: 'ripple', label: 'Ripple', mode: 'fx', fx: () => `
          <div class="fx-cap"><span>Ripple Delete Gap</span><span class="fx-tag is-green">-01:12 Closed</span></div>
          <div class="fx-timeline">
            <div class="fx-track-row"><span class="fx-trk-lbl">V1</span><div class="fx-clips" style="gap:2px"><div class="fx-clip fx-clip-v" style="flex:1">Intro_Cut</div><div class="fx-clip fx-clip-v" style="flex:1.2">Module_Snap</div></div></div>
            <div class="fx-track-row"><span class="fx-trk-lbl">A1</span><div class="fx-clips"><div class="fx-clip fx-clip-a" style="flex:1">Sync_Beat.wav</div></div></div>
          </div>` },
        { icon: 'marker', label: 'Marker', mode: 'fx', fx: () => `
          <div class="fx-cap"><span>Beat Marker Dropped</span><span class="fx-tag is-blue">#04 · Drop</span></div>
          <div class="fx-timeline">
            <div class="fx-track-row"><span class="fx-trk-lbl">V1</span><div class="fx-clips"><div class="fx-clip fx-clip-v" style="flex:1">KLYK75_Launch_Cut.mp4</div></div></div>
            <span class="fx-playhead"></span><span class="fx-marker-pin"></span>
          </div>` },
        { icon: 'color', label: 'Color', mode: 'fx', fx: () => `
          <div class="fx-cap"><span>Lumetri Preset Applied</span><span class="fx-tag is-amber">Teal &amp; Amber</span></div>
          <div class="fx-timeline">
            <div class="fx-track-row"><span class="fx-trk-lbl">V1</span><div class="fx-clips"><div class="fx-clip fx-clip-v is-grade" style="flex:1">Hero_8K · +14% Contrast</div></div></div>
          </div>` },
        { icon: 'wave', label: 'Audio', mode: 'fx', fx: () => `
          <div class="fx-cap"><span>Loudness Normalized</span><span class="fx-tag is-green">-14 LUFS</span></div>
          <div class="fx-bars"><i style="height:45%"></i><i style="height:78%"></i><i style="height:64%"></i><i style="height:92%"></i><i style="height:56%"></i><i style="height:72%"></i></div>` },
        { icon: 'exportIc', label: 'Export', mode: 'fx', fx: () => `
          <div class="fx-cap"><span>H.264 · 4K 60fps</span><span class="fx-tag is-green">100% Done ✓</span></div>
          <div class="fx-prog-wrap"><div class="fx-prog-fill"></div></div>` },
      ],
    },
    photoshop: {
      name: 'Photoshop',
      voice: {
        label: 'AI Voice',
        mode: 'text',
        input: '"Extend dark slate desk backdrop by 20% left"',
        output: 'Generative Fill blended slate texture seamlessly.',
      },
      keys: [
        { icon: 'layers', label: 'Layer', mode: 'fx', fx: () => `
          <div class="fx-layers">
            <div class="fx-layer-row is-new"><span class="fx-thumb"></span><span>Layer 4 · Rim Glow</span><span class="fx-tag is-blue" style="margin-left:auto">Screen</span></div>
            <div class="fx-layer-row"><span class="fx-thumb" style="background:#262932"></span><span>KLYK_75_Host_8K</span></div>
          </div>` },
        { icon: 'brush', label: 'Brush', mode: 'fx', fx: () => `
          <div class="fx-brush-row">
            <span class="fx-brush-dot"></span>
            <div style="flex:1"><div class="fx-cap"><span>Soft Round</span><span class="fx-tag is-blue">42px · 80%</span></div><div style="margin-top:6px;font-size:14px;color:rgba(255,255,255,.55)">Turn metal dial to resize live</div></div>
          </div>` },
        { icon: 'mask', label: 'Mask', mode: 'fx', fx: () => `
          <div class="fx-layers">
            <div class="fx-layer-row is-new"><span class="fx-thumb is-mask"></span><span>Alpha Layer Mask</span><span class="fx-tag is-green" style="margin-left:auto">Active</span></div>
          </div>` },
        { icon: 'curves', label: 'Curves', mode: 'fx', fx: () => `
          <div class="fx-cap"><span>S-Curve Contrast</span><span class="fx-tag is-blue">+12 / -6</span></div>
          <svg class="fx-curves-svg" viewBox="0 0 260 64" fill="none"><line x1="0" y1="64" x2="260" y2="0" stroke="rgba(255,255,255,.15)" stroke-dasharray="4 4"/><path d="M0 64 C 75 62, 110 26, 175 14 S 230 2, 260 0" stroke="#31a8ff" stroke-width="2.5"/></svg>` },
        { icon: 'wand', label: 'Cutout', mode: 'fx', fx: () => `
          <div class="fx-cap"><span>Subject Isolated</span><span class="fx-tag is-green">BG Removed ✓</span></div>
          <div class="fx-canvas is-frame"><div class="fx-card-mini is-accent">KLYK_75_Cutout.png</div></div>` },
        { icon: 'exportIc', label: 'Export', mode: 'fx', fx: () => `
          <div class="fx-cap"><span>Hero_8K.webp · 95%</span><span class="fx-tag is-green">Saved ✓</span></div>
          <div class="fx-prog-wrap"><div class="fx-prog-fill"></div></div>` },
      ],
    },
    excel: {
      name: 'Excel',
      voice: {
        label: 'AI Voice',
        mode: 'text',
        input: '"Highlight any SKU with margin below 35%"',
        output: 'Applied conditional rule across D2:D24 · 2 rows flagged.',
      },
      keys: [
        { icon: 'sigma', label: 'AutoSum', mode: 'fx', fx: () => `
          <div class="fx-grid">
            <span class="is-hd">Item</span><span class="is-hd">Qty</span><span class="is-hd">Total</span>
            <span>Batch 01</span><span>240</span><span>$48,600</span>
            <span class="is-hi">=SUM()</span><span class="is-hi">240</span><span class="is-hi">$48,600</span>
          </div>` },
        { icon: 'chart', label: 'Chart', mode: 'fx', fx: () => `
          <div class="fx-cap"><span>Q1–Q4 Revenue</span><span class="fx-tag is-green">+42% QoQ</span></div>
          <div class="fx-bars"><i style="height:36%"></i><i style="height:54%"></i><i style="height:72%"></i><i style="height:98%"></i></div>` },
        { icon: 'filter', label: 'Filter', mode: 'fx', fx: () => `
          <div class="fx-cap"><span>Active Filter</span><span class="fx-tag is-green">US · Early Bird</span></div>
          <div class="fx-grid"><span>Host + AI</span><span>184</span><span class="is-hi">Top #1</span></div>` },
        { icon: 'pivot', label: 'Pivot', mode: 'fx', fx: () => `
          <div class="fx-cap"><span>Module Attach Rate</span><span class="fx-tag is-green">+34% Avg</span></div>
          <div class="fx-grid"><span>E-Ink Bar</span><span>78%</span><span class="is-hi">High</span></div>` },
        { icon: 'dollar', label: 'Currency', mode: 'fx', fx: () => `
          <div class="fx-cap"><span>Format Applied</span><span class="fx-tag is-green">USD $#,##0.00</span></div>
          <div class="fx-grid"><span>12480</span><span>→</span><span class="is-hi">$12,480.00</span></div>` },
        { icon: 'freeze', label: 'Freeze', mode: 'fx', fx: () => `
          <div class="fx-cap"><span>Top Row Locked</span><span class="fx-tag is-blue">Row 1 Frozen</span></div>
          <div class="fx-grid"><span class="is-hi">SKU</span><span class="is-hi">Unit</span><span class="is-hi">Margin</span></div>` },
      ],
    },
    figma: {
      name: 'Figma',
      voice: {
        label: 'AI Voice',
        mode: 'text',
        input: '"Generate dark mode tokens for mobile cards"',
        output: 'Created 8 surface & border variables in Theme / Dark.',
      },
      keys: [
        { icon: 'autolay', label: 'Auto Lay', mode: 'fx', fx: () => `
          <div class="fx-cap"><span>Auto Layout Applied</span><span class="fx-tag is-purple">Gap 12px</span></div>
          <div class="fx-canvas"><div class="fx-card-mini">A</div><span class="fx-gap-badge">12</span><div class="fx-card-mini is-accent">B</div><span class="fx-gap-badge">12</span><div class="fx-card-mini">C</div></div>` },
        { icon: 'comp', label: 'Comp', mode: 'fx', fx: () => `
          <div class="fx-cap"><span>Master Component</span><span class="fx-tag is-purple">❖ Card / Dark</span></div>
          <div class="fx-canvas is-comp"><div class="fx-card-mini is-accent">❖ Button / Primary</div></div>` },
        { icon: 'frame', label: 'Frame', mode: 'fx', fx: () => `
          <div class="fx-cap"><span>Frame Wrapped</span><span class="fx-tag is-blue"># 390 × 844</span></div>
          <div class="fx-canvas is-frame"><div class="fx-card-mini">iPhone 15 · Hero</div></div>` },
        { icon: 'align', label: 'Align', mode: 'fx', fx: () => `
          <div class="fx-cap"><span>Centered Axis</span><span class="fx-tag is-amber">X = 0px</span></div>
          <div class="fx-canvas"><div class="fx-card-mini is-accent" style="flex:0 0 62%">Aligned Center</div></div>` },
        { icon: 'proto', label: 'Proto', mode: 'fx', fx: () => `
          <div class="fx-cap"><span>Interaction Linked</span><span class="fx-tag is-blue">On Click</span></div>
          <div class="fx-canvas"><div class="fx-card-mini">Sign Up</div><span class="fx-proto-arrow">→</span><div class="fx-card-mini is-accent">Survey Modal</div></div>` },
        { icon: 'exportIc', label: 'Export', mode: 'fx', fx: () => `
          <div class="fx-cap"><span>klyk-logo.svg · 2×</span><span class="fx-tag is-green">Exported ✓</span></div>
          <div class="fx-prog-wrap"><div class="fx-prog-fill"></div></div>` },
      ],
    },
  };

  if (aiDemoBox && aiDemoKey && aiSlotBtns.length) {
    let curAppKey = 'claude';
    let curSlot = 0; // 0..5 or 'voice'
    let aiTypeTimer = null;
    let aiAutoTimer = null;
    let aiFlipTimer = null;
    let aiInView = false;

    function renderDeckFaces(appKey, animateFlip = true) {
      const preset = DECK_APPS[appKey];
      if (!preset) return;
      aiSlotBtns.forEach((btn, i) => {
        const k = preset.keys[i];
        const face = btn.querySelector('.ai-lcd-face');
        if (face && k) {
          face.innerHTML = `${lcdSvg(k.icon)}<span class="ai-lcd-lbl">${k.label}</span>`;
          btn.setAttribute('aria-label', `${preset.name} ${k.label} key`);
        }
      });
      if (animateFlip && aiHardware && !reduced) {
        clearTimeout(aiFlipTimer);
        aiHardware.classList.remove('is-flip');
        void aiHardware.offsetWidth;
        aiHardware.classList.add('is-flip');
        aiFlipTimer = setTimeout(() => aiHardware.classList.remove('is-flip'), 280);
      }
    }

    function playDeckSlot(slot, isManual = false) {
      const preset = DECK_APPS[curAppKey];
      if (!preset) return;
      curSlot = slot;
      clearInterval(aiTypeTimer);
      clearTimeout(aiAutoTimer);

      const isVoice = slot === 'voice';
      const item = isVoice ? preset.voice : preset.keys[slot];
      if (!item) return;

      aiVoiceBtn?.classList.toggle('is-hit', isVoice);
      aiSlotBtns.forEach((b, i) => b.classList.toggle('is-hit', !isVoice && i === slot));
      aiDemoBox.classList.toggle('is-voice', isVoice);
      aiDemoKey.textContent = item.label;
      if (aiDemoApp) aiDemoApp.textContent = preset.name;

      if (item.mode === 'fx' && aiFxStage && aiTextStage) {
        aiTextStage.hidden = true;
        aiFxStage.hidden = false;
        aiFxStage.innerHTML = item.fx();
      } else if (aiTextStage && aiFxStage) {
        aiFxStage.hidden = true;
        aiTextStage.hidden = false;
        if (aiDemoIn) aiDemoIn.textContent = item.input || '';
        if (reduced) {
          if (aiDemoOut) aiDemoOut.textContent = item.output || '';
        } else {
          if (aiDemoOut) aiDemoOut.textContent = '';
          let pos = 0;
          const chars = [...(item.output || '')];
          aiTypeTimer = setInterval(() => {
            pos += 2;
            if (aiDemoOut) aiDemoOut.textContent = chars.slice(0, pos).join('');
            if (pos >= chars.length) {
              clearInterval(aiTypeTimer);
              aiTypeTimer = null;
            }
          }, 18);
        }
      }

      if (aiInView) {
        aiAutoTimer = setTimeout(() => {
          const next = curSlot === 'voice' ? 0 : (curSlot + 1) % 6;
          playDeckSlot(next, false);
        }, isManual ? 7500 : 3600);
      }
    }

    function selectDeckApp(appKey, isManual = false) {
      if (!DECK_APPS[appKey]) return;
      curAppKey = appKey;
      aiAppTabs.forEach(btn => {
        const on = btn.dataset.deckApp === appKey;
        btn.classList.toggle('is-on', on);
        btn.setAttribute('aria-selected', String(on));
      });
      renderDeckFaces(appKey, isManual);
      playDeckSlot(0, isManual);
    }

    aiAppTabs.forEach(btn => {
      btn.addEventListener('click', () => selectDeckApp(btn.dataset.deckApp, true));
    });
    aiSlotBtns.forEach((btn, i) => {
      btn.addEventListener('click', () => playDeckSlot(i, true));
    });
    aiVoiceBtn?.addEventListener('click', () => playDeckSlot('voice', true));
    aiDemoBox.addEventListener('click', () => {
      const next = curSlot === 'voice' ? 0 : (curSlot + 1) % 6;
      playDeckSlot(next, true);
    });

    selectDeckApp('claude', false);
    new IntersectionObserver(entries => {
      aiInView = entries[0].isIntersecting;
      clearTimeout(aiAutoTimer);
      if (aiInView) {
        aiAutoTimer = setTimeout(() => {
          const next = curSlot === 'voice' ? 0 : (curSlot + 1) % 6;
          playDeckSlot(next, false);
        }, 3000);
      }
    }, { threshold: 0.2 }).observe(aiHardware || aiDemoBox);
  }

  /* ── 8 · Calculator (True SVG 7-Segment LCD + Real Physical Key Press-Down + Live Chat Quote SEND!) ── */
  const segSvg = document.getElementById('calc-seg-svg');
  const chatTyped = document.getElementById('chat-typed');
  const chatSent = document.getElementById('chat-sent');
  const chatDot = document.getElementById('chat-dot');
  const chatComposer = document.getElementById('chat-composer');
  const chatSendPill = document.getElementById('chat-send-pill');
  const calcLayer = document.getElementById('calc-keys-layer');

  // Authentic 7-segment digit geometry matching spec-04-calc.webp (crisp beveled segments)
  const SEG_MAP = {
    '0': [1,1,1,1,1,1,0], '1': [0,1,1,0,0,0,0], '2': [1,1,0,1,1,0,1], '3': [1,1,1,1,0,0,1],
    '4': [0,1,1,0,0,1,1], '5': [1,0,1,1,0,1,1], '6': [1,0,1,1,1,1,1], '7': [1,1,1,0,0,0,0],
    '8': [1,1,1,1,1,1,1], '9': [1,1,1,1,0,1,1], '-': [0,0,0,0,0,0,1], ' ': [0,0,0,0,0,0,0]
  };
  function draw7Seg(str) {
    if (!segSvg) return;
    // Parse into slots (digit + optional trailing '.' or ',')
    const chars = [];
    for (const ch of String(str)) {
      if ((ch === '.' || ch === ',') && chars.length) { chars[chars.length - 1].punct = ch; }
      else if (SEG_MAP[ch] !== undefined) { chars.push({ d: ch, punct: '' }); }
    }
    const maxSlots = 9;
    while (chars.length < maxSlots) chars.unshift({ d: ' ', punct: '' });
    const shown = chars.slice(-maxSlots);
    const step = 44;
    let out = '';
    shown.forEach((slot, idx) => {
      const ox = 16 + idx * step;
      const mask = SEG_MAP[slot.d] || SEG_MAP[' '];
      const polys = [
        `${ox+5},6 ${ox+29},6 ${ox+25},12 ${ox+9},12`,          // a top
        `${ox+31},8 ${ox+31},33 ${ox+26},30 ${ox+26},13`,       // b top-right
        `${ox+31},39 ${ox+31},64 ${ox+26},59 ${ox+26},42`,      // c bot-right
        `${ox+5},66 ${ox+29},66 ${ox+25},60 ${ox+9},60`,        // d bot
        `${ox+3},39 ${ox+3},64 ${ox+8},59 ${ox+8},42`,          // e bot-left
        `${ox+3},8 ${ox+3},33 ${ox+8},30 ${ox+8},13`,           // f top-left
        `${ox+6},36 ${ox+9},33 ${ox+25},33 ${ox+28},36 ${ox+25},39 ${ox+9},39` // g mid
      ];
      polys.forEach((pts, s) => {
        const on = mask[s];
        out += `<polygon points="${pts}" fill="${on ? '#141713' : 'rgba(20,23,19,0.06)'}" />`;
      });
      if (slot.punct === '.') {
        out += `<rect x="${ox+34}" y="60" width="5.5" height="6" rx="1" fill="#141713" />`;
      } else if (slot.punct === ',') {
        out += `<polygon points="${ox+34},60 ${ox+39.5},60 ${ox+37.5},71 ${ox+33},71" fill="#141713" />`;
      }
    });
    segSvg.innerHTML = out;
  }

  // Build 19 physical depressible keys over 3D-locked u-calc.webp (exact % coordinates projected from KLYK75.blend)
  const COLS = [5.76, 28.02, 50.28, 72.55];
  const COLW = [21.69, 21.69, 21.69, 21.69];
  const ROWS = [27.90, 41.54, 55.17, 68.81, 82.44];
  const ROWH = [13.92, 13.85, 13.85, 13.91, 13.91];
  const KEY_DEFS = [
    ['AC',0,0], ['/',1,0], ['*',2,0], ['BS',3,0],
    ['7',0,1],  ['8',1,1], ['9',2,1], ['-',3,1],
    ['4',0,2],  ['5',1,2], ['6',2,2], ['+',3,2],
    ['1',0,3],  ['2',1,3], ['3',2,3],
    ['0',0,4],  ['.',1,4], ['SEND',2,4],
    ['=',3,3,true] // tall 2U key
  ];
  const keyEls = {};
  let calcBuf = '22680', prevVal = null, op = null, fresh = true;

  function fmtNum(s) {
    if (s === '' || s === '-') return s || '0';
    const [intP, decP] = String(s).split('.');
    const withComma = intP.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return decP !== undefined ? `${withComma}.${decP}` : withComma;
  }
  function renderCalc() { draw7Seg(fmtNum(calcBuf)); }

  function handleCalcKey(k) {
    if (k === 'AC') { calcBuf = '0'; prevVal = null; op = null; fresh = true; }
    else if (k === 'BS') { calcBuf = calcBuf.length > 1 ? calcBuf.slice(0, -1) : '0'; }
    else if (k === 'SEND') {
      const formatted = fmtNum(calcBuf);
      if (chatSent) {
        if (chatTyped && !chatTyped.textContent) {
          chatTyped.textContent = 'Our service quote is $21,000 + 8% tax, for a total of ';
        }
        chatSent.textContent = `USD ${formatted}`;
        if (chatDot) chatDot.textContent = '.';
        chatSent.classList.add('is-hit');
        chatComposer?.classList.add('is-active');
        chatSendPill?.classList.add('is-hit');
        setTimeout(() => {
          chatSent.classList.remove('is-hit');
          chatComposer?.classList.remove('is-active');
          chatSendPill?.classList.remove('is-hit');
        }, 700);
      }
      return;
    } else if (['+','-','*','/'].includes(k)) {
      prevVal = parseFloat(calcBuf) || 0; op = k; fresh = true;
    } else if (k === '=') {
      if (op && prevVal !== null) {
        const cur = parseFloat(calcBuf) || 0;
        let res = cur;
        if (op === '+') res = prevVal + cur;
        else if (op === '-') res = prevVal - cur;
        else if (op === '*') res = prevVal * cur;
        else if (op === '/') res = cur ? prevVal / cur : 0;
        const rounded = Math.round(res * 100) / 100;
        calcBuf = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
        prevVal = null; op = null; fresh = true;
      }
    } else {
      if (fresh) { calcBuf = (k === '.' ? '0.' : k); fresh = false; }
      else if (calcBuf.length < 9 && !(k === '.' && calcBuf.includes('.'))) { calcBuf += k; }
    }
    renderCalc();
  }

  function pressVisualKey(k, duration = 190) {
    const el = keyEls[k];
    if (el) {
      el.classList.add('is-down');
      setTimeout(() => el.classList.remove('is-down'), duration);
    }
    handleCalcKey(k);
  }

  if (calcLayer) {
    KEY_DEFS.forEach(([k, c, r, tall]) => {
      const left = COLS[c], width = COLW[c], top = ROWS[r], height = tall ? 27.55 : ROWH[r];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'calc-key-socket';
      btn.style.cssText = `left:${left}%;top:${top}%;width:${width}%;height:${height}%;`;
      btn.setAttribute('aria-label', `Calculator key ${k}`);
      const cap = document.createElement('span');
      cap.className = 'calc-key-cap';
      // Align background texture pixel-exact to parent u-calc.webp
      const bgW = (100 / width) * 100;
      const bgH = (100 / height) * 100;
      const posX = (left / (100 - width)) * 100;
      const posY = (top / (100 - height)) * 100;
      cap.style.backgroundSize = `${bgW.toFixed(3)}% ${bgH.toFixed(3)}%`;
      cap.style.backgroundPosition = `${posX.toFixed(3)}% ${posY.toFixed(3)}%`;
      btn.appendChild(cap);
      btn.addEventListener('click', () => { stopCalcDemo(); pressVisualKey(k, 160); });
      calcLayer.appendChild(btn);
      keyEls[k] = btn;
    });
  }
  renderCalc();

  // Live chat quote typing + physical calculator keypresses (21000 * 1.08 = 22,680) + SEND into chat input
  const CHAT_PREFIX = 'Our service quote is $21,000 + 8% tax, for a total of ';
  const demoSeq = ['AC', '2', '1', '0', '0', '0', '*', '1', '.', '0', '8', '=', 'SEND'];
  let demoTimers = [];
  let calcAutoLoop = true;
  function stopCalcDemo(disableLoop = true) {
    if (disableLoop) calcAutoLoop = false;
    demoTimers.forEach(clearTimeout);
    demoTimers = [];
  }
  function runCalcDemo(loop = true) {
    stopCalcDemo(false);
    calcAutoLoop = loop;
    if (reduced) {
      if (chatTyped) chatTyped.textContent = CHAT_PREFIX;
      if (chatSent) chatSent.textContent = 'USD 22,680';
      if (chatDot) chatDot.textContent = '.';
      calcBuf = '22680';
      renderCalc();
      return;
    }
    if (chatTyped) chatTyped.textContent = '';
    if (chatSent) chatSent.textContent = '';
    if (chatDot) chatDot.textContent = '';
    chatComposer?.classList.add('is-active');

    let delay = 140;
    for (let i = 1; i <= CHAT_PREFIX.length; i++) {
      const slice = CHAT_PREFIX.slice(0, i);
      demoTimers.push(setTimeout(() => {
        if (chatTyped) chatTyped.textContent = slice;
      }, delay));
      delay += CHAT_PREFIX[i - 1] === ' ' ? 10 : 16;
    }

    delay += 140;
    demoSeq.forEach(k => {
      demoTimers.push(setTimeout(() => pressVisualKey(k, 115), delay));
      delay += k === '=' ? 240 : (k === 'AC' ? 120 : 120);
    });

    demoTimers.push(setTimeout(() => {
      demoTimers = [];
      if (calcAutoLoop && calcInView) runCalcDemo(true);
    }, delay + 3200));
  }
  document.getElementById('calc-demo-btn')?.addEventListener('click', () => runCalcDemo(true));
  let calcInView = false;
  let calcStarted = false;
  const calcObs = new IntersectionObserver(entries => {
    calcInView = entries[0].isIntersecting;
    if (calcInView && !calcStarted) {
      calcStarted = true;
      runCalcDemo(true);
    } else if (calcInView && calcAutoLoop && demoTimers.length === 0) {
      runCalcDemo(true);
    }
  }, { threshold: 0.35 });
  const calcSec = document.getElementById('hw-calc-live');
  if (calcSec) calcObs.observe(calcSec);

  /* ── 9 · Audio Deck — Directly Draggable Metal Faders + Real-Time PC Audio & Mic VU ── */
  const audioWrap = document.getElementById('hw-audio-live');
  const vuCols = [0, 1, 2].map(c => {
    const col = document.querySelector(`.hw-vu-col[data-col="${c}"]`);
    if (!col) return [];
    col.innerHTML = Array.from({ length: 10 }, () => '<i></i>').join('');
    return [...col.children];
  });
  const dbEls = [0, 1, 2].map(i => document.getElementById(`db-${i}`));
  const voiceRow = document.getElementById('ac-voice-row');
  const audioStatus = document.getElementById('audio-status');
  const sysBtn = document.getElementById('live-sys-btn');
  const sysTxt = document.getElementById('live-sys-txt');
  const micBtn = document.getElementById('live-mic-btn');
  const micTxt = document.getElementById('live-mic-txt');

  const faderVals = [82, 64, 46]; // 0..100
  const faderEls = [0, 1, 2].map(i => document.getElementById(`fader-${i}`));

  function positionFader(ch, pct) {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    faderVals[ch] = clamped;
    const knob = faderEls[ch];
    if (knob) {
      // top 8% = 100%, top 92% = 0% inside rail
      const topPct = 92 - (clamped / 100) * 84;
      knob.style.top = `${topPct.toFixed(1)}%`;
      knob.setAttribute('aria-valuenow', String(clamped));
    }
  }
  faderVals.forEach((v, ch) => positionFader(ch, v));

  // Pointer & touch dragging on the 3 physical metal fader rails
  document.querySelectorAll('.fader-rail').forEach(rail => {
    const ch = parseInt(rail.dataset.ch, 10);
    const knob = faderEls[ch];
    const updateFromClientY = clientY => {
      const rect = rail.getBoundingClientRect();
      const rel = 1 - (clientY - rect.top) / Math.max(1, rect.height);
      positionFader(ch, rel * 100);
    };
    rail.addEventListener('pointerdown', e => {
      e.preventDefault();
      rail.setPointerCapture(e.pointerId);
      knob?.classList.add('is-drag');
      updateFromClientY(e.clientY);
      const onMove = ev => updateFromClientY(ev.clientY);
      const onUp = () => {
        knob?.classList.remove('is-drag');
        rail.removeEventListener('pointermove', onMove);
        rail.removeEventListener('pointerup', onUp);
        rail.removeEventListener('pointercancel', onUp);
      };
      rail.addEventListener('pointermove', onMove);
      rail.addEventListener('pointerup', onUp);
      rail.addEventListener('pointercancel', onUp);
    });
  });

  let micMuted = false, allMuted = false;
  let audioCtx = null, sysAnalyser = null, micAnalyser = null, sysStream = null, micStream = null;
  function ensureAudioCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  document.getElementById('hw-mic-mute')?.addEventListener('click', () => {
    micMuted = !micMuted;
    audioWrap?.classList.toggle('mic-muted', micMuted);
    voiceRow?.classList.toggle('is-muted', micMuted);
  });
  document.getElementById('hw-all-mute')?.addEventListener('click', () => {
    allMuted = !allMuted;
    audioWrap?.classList.toggle('all-muted', allMuted);
  });

  sysBtn?.addEventListener('click', async () => {
    if (sysStream) {
      sysStream.getTracks().forEach(t => t.stop());
      sysStream = null; sysAnalyser = null;
      sysBtn.classList.remove('is-live');
      if (sysTxt) sysTxt.textContent = 'PC Audio';
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      const tracks = stream.getAudioTracks();
      if (!tracks.length) {
        stream.getTracks().forEach(t => t.stop());
        return;
      }
      sysStream = stream;
      const ctx = ensureAudioCtx();
      const src = ctx.createMediaStreamSource(new MediaStream(tracks));
      sysAnalyser = ctx.createAnalyser();
      sysAnalyser.fftSize = 256; sysAnalyser.smoothingTimeConstant = 0.72;
      src.connect(sysAnalyser);
      sysBtn.classList.add('is-live');
      if (sysTxt) sysTxt.textContent = 'PC Audio ●';
      tracks[0].addEventListener('ended', () => {
        sysStream = null; sysAnalyser = null;
        sysBtn.classList.remove('is-live');
        if (sysTxt) sysTxt.textContent = 'PC Audio';
      });
    } catch (_) {}
  });

  micBtn?.addEventListener('click', async () => {
    if (micStream) {
      micStream.getTracks().forEach(t => t.stop());
      micStream = null; micAnalyser = null;
      micBtn.classList.remove('is-live');
      if (micTxt) micTxt.textContent = 'Mic Voice';
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStream = stream;
      const ctx = ensureAudioCtx();
      const src = ctx.createMediaStreamSource(stream);
      micAnalyser = ctx.createAnalyser();
      micAnalyser.fftSize = 256; micAnalyser.smoothingTimeConstant = 0.68;
      src.connect(micAnalyser);
      micBtn.classList.add('is-live');
      if (micTxt) micTxt.textContent = 'Mic Voice ●';
    } catch (_) {}
  });

  function bandEnergy(analyser, s, e) {
    const data = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(data);
    let sum = 0; const end = Math.min(e, data.length);
    for (let i = s; i < end; i++) sum += data[i];
    return sum / Math.max(1, end - s) / 255;
  }

  let vuPhase = 0;
  function renderAudioVU() {
    vuPhase += 0.085;
    const lvls = [0, 0, 0];
    if (!allMuted) {
      const g0 = faderVals[0] / 100, g1 = faderVals[1] / 100, g2 = faderVals[2] / 100;
      if (sysAnalyser) {
        lvls[0] = Math.min(10, Math.round(bandEnergy(sysAnalyser, 1, 24) * 14 * g0));
        lvls[1] = Math.min(10, Math.round(bandEnergy(sysAnalyser, 16, 64) * 15 * g1));
      } else {
        lvls[0] = g0 < 0.03 ? 0 : Math.min(10, Math.max(1, Math.round((6.6 + Math.sin(vuPhase) * 2.2 + Math.cos(vuPhase * 2.1) * 1.1) * g0)));
        lvls[1] = g1 < 0.03 ? 0 : Math.min(10, Math.max(1, Math.round((6.4 + Math.sin(vuPhase * 1.35 + 1.4) * 2.3) * g1)));
      }
      if (!micMuted) {
        if (micAnalyser) lvls[2] = Math.min(10, Math.round(bandEnergy(micAnalyser, 3, 42) * 16 * g2));
        else if (sysAnalyser) lvls[2] = Math.min(10, Math.round(bandEnergy(sysAnalyser, 8, 30) * 13 * g2));
        else lvls[2] = g2 < 0.03 ? 0 : Math.min(10, Math.max(1, Math.round((6.2 + Math.sin(vuPhase * 1.7 + 2.8) * 2.4) * g2)));
      }
    }
    vuCols.forEach((bars, c) => {
      const n = lvls[c];
      bars.forEach((b, i) => {
        const on = i < n;
        b.classList.toggle('on', on);
        b.classList.toggle('peak', on && i === n - 1 && n >= 7);
      });
      if (dbEls[c]) {
        if (allMuted || (c === 2 && micMuted)) dbEls[c].textContent = 'MUTED';
        else dbEls[c].textContent = `${faderVals[c]}%`;
      }
    });
    requestAnimationFrame(renderAudioVU);
  }
  requestAnimationFrame(renderAudioVU);

  /* ── 10 · Wrist Rest Symmetrical Center Split (Closed Centered -> Click Splits Lid Up + Tray Down) ── */
  const wristStage = document.getElementById('wrist-anim-stage');
  const wristBtn = document.getElementById('wrist-toggle-btn');
  const wristTxt = document.getElementById('wrist-toggle-txt');
  let wristOpen = false;
  function setWrist(open) {
    wristOpen = open;
    wristStage?.classList.toggle('is-open', open);
    wristBtn?.classList.toggle('is-closed', !open);
    if (wristTxt) wristTxt.textContent = open ? 'Close lid' : 'Open lid';
  }
  const toggleWrist = () => setWrist(!wristOpen);
  wristStage?.addEventListener('click', toggleWrist);
  wristBtn?.addEventListener('click', toggleWrist);

  /* ── 11 · Interactive Fingerprint Sliding-Switch Widget (Click to Slide Switch & Telescope USB-C Plug) ── */
  const fswBtn = document.getElementById('fido-switch-btn');
  const fswCol = fswBtn?.closest('.fido-switch-col');
  if (fswBtn) {
    let fswOpen = false;
    function setFsw(open) {
      fswOpen = open;
      fswBtn.classList.toggle('is-open', open);
      fswCol?.classList.toggle('is-open', open);
      fswBtn.setAttribute('aria-pressed', String(open));
    }
    fswBtn.addEventListener('click', () => setFsw(!fswOpen));
    // Gentle one-time live preview peek when scrolled into view so visitors immediately discover the sliding switch
    let peeked = false;
    new IntersectionObserver(entries => {
      if (peeked || !entries[0].isIntersecting) return;
      peeked = true;
      setTimeout(() => { if (!fswOpen) setFsw(true); }, 950);
      setTimeout(() => { if (fswOpen) setFsw(false); }, 2550);
    }, { threshold: 0.45 }).observe(fswBtn);
  }

  /* ── 11B · Host Keyboard: heading & body typed out one character at a time ── */
  const hostFloat = document.querySelector('.host-float');
  const lines = [...document.querySelectorAll('.type-line')];
  if (hostFloat && lines.length) {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    async function typeLine(el, speed) {
      const text = el.dataset.type || '';
      const on = el.querySelector('.tl-on');
      const off = el.querySelector('.tl-off');
      for (let i = 1; i <= text.length; i++) {
        on.textContent = text.slice(0, i);
        off.textContent = text.slice(i);
        await sleep(text[i - 1] === ' ' ? speed * 0.6 : speed);
      }
      el.classList.add('is-done');
    }
    let typed = false;
    const typeObs = new IntersectionObserver(async entries => {
      if (typed || !entries[0].isIntersecting) return;
      typed = true;
      typeObs.disconnect();
      if (reduced) { lines.forEach(l => { l.querySelector('.tl-on').textContent = l.dataset.type; l.querySelector('.tl-off').textContent = ''; l.classList.add('is-done'); }); return; }
      await sleep(150);
      await typeLine(lines[0], 27);
      await sleep(100);
      if (lines[1]) await typeLine(lines[1], 10);
    }, { threshold: 0.4 });
    typeObs.observe(hostFloat);
  }

  /* ── 11C · Pure 90° Top-Down 60fps Code Animation (Constant 1.1U Scale · Smooth Motion · Zero PPT Slides) ── */
  const faStage = document.getElementById('fido-anim');
  const faDummy = document.getElementById('fa-dummy-wrap');
  const faFido = document.getElementById('fa-fido-wrap');
  const faPlug = document.getElementById('fa-plug-top');
  const faBayRing = document.getElementById('fa-bay-ring');
  const faPortRing = document.getElementById('fa-port-ring');

  if (faStage && faDummy && faFido) {
    // Exact coordinates in % of stage width/height (measured from V11_topdown_desk.png 1672x941):
    // Both dummy & fingerprint key are STRICTLY locked to 9.211% x 15.303% (exact 1.1U bay size!)
    const BAY = { x: 41.627, y: 8.502 };
    const LAPTOP_FLUSH = { x: 65.969, y: 39.320 }; // Right edge = 65.969 + 9.211 = 75.180% (MacBook left edge!)
    const LAPTOP_APPROACH = { x: 60.2, y: 39.320 }; // Aligned straight horizontally outside MacBook port

    const clamp01 = v => Math.max(0, Math.min(1, v));
    const lerp = (a, b, t) => a + (b - a) * t;
    const easeInOut = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    const easeOut = t => 1 - Math.pow(1 - t, 3);
    const easeInCubic = t => t * t * t;
    const seg = (t, a, b) => clamp01((t - a) / (b - a));

    const LOOP = 9800;
    const SPEED = 1.3;
    let faStart = performance.now(), faVisible = true;
    new IntersectionObserver(es => {
      faVisible = es[0].isIntersecting;
      if (faVisible) faStart = performance.now();
    }, { threshold: 0.15 }).observe(faStage);

    function placePiece(el, xPct, yPct, lift, opacity) {
      // Translate relative to stage size in px (zero rounding jitter, exact 1:1 responsive scaling)
      const sw = faStage.clientWidth;
      const sh = faStage.clientHeight;
      const px = (xPct / 100) * sw;
      const py = (yPct / 100) * sh;
      const sc = 1 + 0.115 * lift; // Subtle vertical elevation scale only when lifted off desk/bay
      const shY = 3 + 22 * lift;
      const shB = 5 + 20 * lift;
      const shA = 0.55 + 0.35 * lift;
      el.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.filter = `drop-shadow(0 ${shY.toFixed(1)}px ${shB.toFixed(1)}px rgba(0, 0, 0, ${shA.toFixed(2)}))`;
    }

    function renderTopDown(now) {
      if (faVisible) {
        const t = typeof window.__faT === 'number' ? window.__faT : (reduced ? 3400 : ((now - faStart) * SPEED) % LOOP);

        // 1) Smoked charcoal dummy filler keycap: rests in bay -> lifts off top -> returns at end of loop
        let dx = BAY.x, dy = BAY.y, dLift = 0, dOp = 1;
        if (t < 950) {
          dLift = 0; dOp = 1;
        } else if (t < 1850) {
          const u = easeInOut(seg(t, 950, 1850));
          dLift = Math.min(1, u * 2.2);
          dy = lerp(BAY.y, -22, u);
          dx = lerp(BAY.x, BAY.x + 2.5, u);
          dOp = 1 - seg(t, 1450, 1850);
        } else if (t < 8750) {
          dOp = 0; dy = -22;
        } else if (t < 9550) {
          const u = easeOut(seg(t, 8750, 9550));
          dy = lerp(-22, BAY.y, u);
          dLift = 1 - u;
          dOp = seg(t, 8750, 9050);
        } else {
          dLift = 0; dOp = 1;
        }
        placePiece(faDummy, dx, dy, dLift, dOp);

        // 2) Fingerprint key (strictly constant 1.1U size!):
        //    enters above bay -> magnetic snap down into bay -> holds -> lifts -> glides to MacBook + slides USB-C plug out -> clicks flush into MacBook -> holds -> unplugs & exits
        let fx = BAY.x, fy = -22, fLift = 1, fOp = 0, plugExt = 0;
        let bayGlow = 0, portGlow = 0;

        if (t < 1900) {
          fOp = 0;
        } else if (t < 2650) {
          // Glides in cleanly over empty 3-pin bay
          const u = easeOut(seg(t, 1900, 2650));
          fx = lerp(BAY.x + 7, BAY.x, u);
          fy = lerp(-18, BAY.y, u);
          fLift = 1;
          fOp = seg(t, 1900, 2200);
        } else if (t < 2920) {
          // Sudden magnetic snap straight down into bay!
          const u = easeInCubic(seg(t, 2650, 2920));
          fx = BAY.x; fy = BAY.y;
          fLift = 1 - u;
          fOp = 1;
        } else if (t < 4350) {
          // Seated dead-flush inside 1.1U keyboard bay
          fx = BAY.x; fy = BAY.y; fLift = 0; fOp = 1;
          bayGlow = t < 3650 ? Math.max(0, 1 - (t - 2920) / 730) : 0;
        } else if (t < 4850) {
          // Smooth vertical lift out of bay
          const u = easeOut(seg(t, 4350, 4850));
          fx = BAY.x; fy = BAY.y;
          fLift = u; fOp = 1;
        } else if (t < 6000) {
          // Smooth curved glide across dark desk gap to align horizontally with MacBook USB-C port
          // Mid-flight (5150..5750), bottom slider slides RIGHT and silver USB-C plug telescopes smoothly OUT!
          const u = easeInOut(seg(t, 4850, 6000));
          fx = lerp(BAY.x, LAPTOP_APPROACH.x, u);
          fy = lerp(BAY.y, LAPTOP_APPROACH.y, u);
          fLift = 1; fOp = 1;
          plugExt = easeInOut(seg(t, 5150, 5780));
        } else if (t < 6380) {
          // Crisp straight horizontal plug-in into MacBook Pro vertical left edge!
          const u = easeInCubic(seg(t, 6000, 6380));
          fx = lerp(LAPTOP_APPROACH.x, LAPTOP_FLUSH.x, u);
          fy = LAPTOP_FLUSH.y;
          fLift = 1 - u;
          fOp = 1;
          plugExt = 1;
        } else if (t < 8050) {
          // Plugged dead-flush into MacBook Pro!
          fx = LAPTOP_FLUSH.x; fy = LAPTOP_FLUSH.y;
          fLift = 0; fOp = 1; plugExt = 1;
          portGlow = t < 7200 ? Math.max(0, 1 - (t - 6380) / 820) : 0;
        } else if (t < 8420) {
          // Clean horizontal unplug leftward
          const u = easeOut(seg(t, 8050, 8420));
          fx = lerp(LAPTOP_FLUSH.x, LAPTOP_APPROACH.x, u);
          fy = LAPTOP_FLUSH.y;
          fLift = u; fOp = 1;
          plugExt = 1 - easeInOut(seg(t, 8180, 8420));
        } else if (t < 8880) {
          // Smooth exit upward
          const u = easeInOut(seg(t, 8420, 8880));
          fx = LAPTOP_APPROACH.x;
          fy = lerp(LAPTOP_FLUSH.y, -22, u);
          fLift = 1;
          fOp = 1 - seg(t, 8580, 8880);
          plugExt = 0;
        } else {
          fOp = 0;
        }

        placePiece(faFido, fx, fy, fLift, fOp);
        if (faPlug) {
          // 0 = completely tucked behind fingerprint body (left: 50%), 1 = extended 96% out of right (3 o'clock) edge!
          faPlug.style.transform = `translate3d(${(plugExt * 96).toFixed(1)}%, 0, 0)`;
        }
        if (faBayRing) faBayRing.style.opacity = bayGlow.toFixed(3);
        if (faPortRing) faPortRing.style.opacity = portGlow.toFixed(3);
      }
      requestAnimationFrame(renderTopDown);
    }
    requestAnimationFrame(renderTopDown);
  }

  /* ── 12 · Waitlist Forms (Strict Email Validation + Post-Signup Survey Popup Modal) ── */
  const SURVEY_URL = 'https://forms.gle/YOUR_SURVEY_LINK'; // Replace with your final survey URL
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
  const surveyModal = document.getElementById('survey-modal');
  const surveyCta = document.getElementById('survey-cta');
  if (surveyCta && SURVEY_URL) surveyCta.href = SURVEY_URL;

  function openSurveyModal() {
    if (!surveyModal) return;
    surveyModal.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => surveyModal.classList.add('is-open'));
  }
  function closeSurveyModal() {
    if (!surveyModal || surveyModal.hidden) return;
    surveyModal.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(() => { if (!surveyModal.classList.contains('is-open')) surveyModal.hidden = true; }, 280);
  }
  surveyModal?.querySelectorAll('[data-close-survey]').forEach(el => el.addEventListener('click', closeSurveyModal));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && surveyModal && !surveyModal.hidden) closeSurveyModal();
  });

  function wireWaitlist(formId, inputId, noteId) {
    const form = document.getElementById(formId);
    const input = document.getElementById(inputId);
    const note = document.getElementById(noteId);
    input?.addEventListener('input', () => {
      form?.classList.remove('is-invalid', 'is-shake');
      if (note) { note.hidden = true; note.textContent = ''; note.classList.remove('is-err'); }
    });
    form?.addEventListener('submit', e => {
      e.preventDefault();
      const mail = (input?.value || '').trim();
      if (!EMAIL_RE.test(mail)) {
        form.classList.add('is-invalid');
        form.classList.remove('is-shake');
        void form.offsetWidth;
        form.classList.add('is-shake');
        if (note) {
          note.textContent = 'Please enter a valid email address.';
          note.classList.add('is-err');
          note.hidden = false;
        }
        input?.focus();
        return;
      }
      form.classList.remove('is-invalid', 'is-shake');
      if (note) { note.hidden = true; note.textContent = ''; note.classList.remove('is-err'); }
      try { localStorage.setItem('klyk75_waitlist_email', mail); } catch (_) {}
      input.value = '';
      openSurveyModal();
    });
  }
  wireWaitlist('hero-waitlist-form', 'hero-email', 'hero-waitlist-note');
  wireWaitlist('bottom-waitlist-form', 'bottom-email', 'bottom-waitlist-note');
  /* ── 10 · Gallery Show More / Less Smooth Expand ── */
  const scenesSec = document.getElementById('scenes');
  const sceneMoreBtn = document.getElementById('scene-more-btn');
  const sceneMoreWrap = document.getElementById('scene-more-wrap');
  sceneMoreBtn?.addEventListener('click', () => {
    const open = sceneMoreWrap.classList.toggle('is-open');
    scenesSec?.classList.toggle('is-expanded', open);
    sceneMoreBtn.setAttribute('aria-expanded', String(open));
    sceneMoreBtn.setAttribute('aria-label', open ? 'Show fewer gallery photos' : 'Show more gallery photos');
    sceneMoreWrap.setAttribute('aria-hidden', String(!open));
  });

  /* ── 10B · Swipeable Tech Specs Module Deck (Product Fade Preview + Touch Swipe + Mouse Drag + Tab Sync) ── */
  const specsTabsWrap = document.getElementById('specs-tabs');
  const specsTrack = document.getElementById('specs-track');
  const specTabs = [...document.querySelectorAll('#specs-tabs .spec-tab')];
  const specDots = [...document.querySelectorAll('#specs-dots i')];
  const specPrevs = [...document.querySelectorAll('#specs-preview .spec-prev-img')];
  if (specsTrack && specTabs.length) {
    let specActive = 0;
    let specLockUntil = 0;
    const getSpecStep = () => {
      const c0 = specsTrack.children[0], c1 = specsTrack.children[1];
      return (c0 && c1) ? (c1.offsetLeft - c0.offsetLeft) : (specsTrack.clientWidth || 1);
    };
    function setSpecActive(idx, scrollTab = true) {
      specActive = Math.max(0, Math.min(specTabs.length - 1, idx));
      specTabs.forEach((t, i) => {
        const on = i === specActive;
        t.classList.toggle('is-on', on);
        t.setAttribute('aria-selected', String(on));
        if (on && scrollTab && specsTabsWrap) {
          const targetLeft = t.offsetLeft - (specsTabsWrap.clientWidth - t.offsetWidth) / 2;
          specsTabsWrap.scrollLeft = Math.max(0, targetLeft);
        }
      });
      specDots.forEach((d, i) => d.classList.toggle('is-on', i === specActive));
      specPrevs.forEach((img, i) => img.classList.toggle('is-on', i === specActive));
    }
    let specRaf = 0;
    function goToSpec(idx) {
      const clamped = Math.max(0, Math.min(specTabs.length - 1, idx));
      const targetX = clamped * getSpecStep();
      cancelAnimationFrame(specRaf);
      specLockUntil = Date.now() + 450;
      setSpecActive(clamped, true);
      if (reduced || document.hidden) {
        specsTrack.scrollLeft = targetX;
        return;
      }
      const startX = specsTrack.scrollLeft;
      const delta = targetX - startX;
      if (Math.abs(delta) < 1) { specsTrack.scrollLeft = targetX; return; }
      const t0 = performance.now();
      const dur = 320;
      specsTrack.style.scrollSnapType = 'none';
      function stepAnim(now) {
        const u = Math.min(1, (now - t0) / dur);
        const ease = 1 - Math.pow(1 - u, 3);
        specsTrack.scrollLeft = startX + delta * ease;
        if (u < 1) {
          specRaf = requestAnimationFrame(stepAnim);
        } else {
          specsTrack.scrollLeft = targetX;
          specsTrack.style.scrollSnapType = '';
        }
      }
      specRaf = requestAnimationFrame(stepAnim);
    }
    specTabs.forEach((tab, i) => tab.addEventListener('click', () => goToSpec(i)));
    specDots.forEach((dot, i) => dot.addEventListener('click', () => goToSpec(i)));

    let specScrollT = null;
    specsTrack.addEventListener('scroll', () => {
      if (Date.now() < specLockUntil) return;
      clearTimeout(specScrollT);
      specScrollT = setTimeout(() => {
        const idx = Math.round(specsTrack.scrollLeft / getSpecStep());
        if (idx !== specActive) setSpecActive(idx, true);
      }, 60);
    }, { passive: true });

    // Smooth mouse click-and-drag swipe on desktop
    let sDrag = false, sStartX = 0, sStartLeft = 0;
    specsTrack.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch') return;
      sDrag = true;
      sStartX = e.clientX;
      sStartLeft = specsTrack.scrollLeft;
      specsTrack.classList.add('is-drag');
      specsTrack.setPointerCapture(e.pointerId);
    });
    specsTrack.addEventListener('pointermove', e => {
      if (!sDrag) return;
      specsTrack.scrollLeft = sStartLeft - (e.clientX - sStartX);
    });
    const endSpecDrag = () => {
      if (!sDrag) return;
      sDrag = false;
      specsTrack.classList.remove('is-drag');
      goToSpec(Math.round(specsTrack.scrollLeft / getSpecStep()));
    };
    specsTrack.addEventListener('pointerup', endSpecDrag);
    specsTrack.addEventListener('pointercancel', endSpecDrag);
  }

  /* ── 11 · Smooth Animated FAQ Accordion + Show More / Less Toggle ── */
  document.querySelectorAll('#faq-list .faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  const faqMoreBtn = document.getElementById('faq-more-btn');
  const faqMoreWrap = document.getElementById('faq-more-wrap');
  faqMoreBtn?.addEventListener('click', () => {
    const open = faqMoreWrap.classList.toggle('is-open');
    faqMoreBtn.setAttribute('aria-expanded', String(open));
    faqMoreBtn.setAttribute('aria-label', open ? 'Show fewer FAQ questions' : 'Show all FAQ questions');
    faqMoreWrap.setAttribute('aria-hidden', String(!open));
  });

})();

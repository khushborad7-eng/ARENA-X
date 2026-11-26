/* ==========================================================================
   ARENA X — Section 03: 90-Frame Scroll-Controlled Stadium Camera Engine
   Uses createImageBitmap off-thread decoding, bounded load queue, GPU transforms,
   and demand-driven requestAnimationFrame for lag-free playback.
   ========================================================================== */

(function () {
  'use strict';

  const TOTAL_FRAMES = 90;
  const BUFFER_RADIUS = 12;
  const INITIAL_PRELOAD = 8;
  const MAX_CONCURRENT_LOADS = 4;

  const SCENES = [
    {
      min: 0.0,
      max: 0.13,
      tag: 'SCENE 01 // EXTERIOR APPROACH',
      title: 'APPROACHING THE MONOLITH.',
      desc: 'Sculpted dark titanium and sweeping electric-blue LED ribs emerge through the night mist.',
      wash: 'radial-gradient(circle at 50% 60%, rgba(14,165,233,0.14), transparent 65%)'
    },
    {
      min: 0.13,
      max: 0.27,
      tag: 'SCENE 02 // MONUMENTAL SCALE',
      title: 'ENGINEERED FOR SPECTACLE.',
      desc: 'Rising concentric light arches guide 18,500 fans into the luminous glass concourse.',
      wash: 'radial-gradient(circle at 50% 40%, rgba(56,189,248,0.20), transparent 60%)'
    },
    {
      min: 0.27,
      max: 0.41,
      tag: 'SCENE 03 // ENTERING THE BOWL',
      title: 'CROSSING INTO THE ARENA.',
      desc: 'Overhead steel trusses and suspended acoustic arrays frame the championship court below.',
      wash: 'radial-gradient(circle at 55% 35%, rgba(37,99,235,0.22), transparent 65%)'
    },
    {
      min: 0.41,
      max: 0.55,
      tag: 'SCENE 04 // STADIUM SEATING',
      title: '18,500 IN UNISON.',
      desc: 'Steep panoramic seating tiers wrap the floor with unbroken sightlines and reactive ribbon displays.',
      wash: 'radial-gradient(circle at 35% 50%, rgba(56,189,248,0.22), transparent 65%)'
    },
    {
      min: 0.55,
      max: 0.69,
      tag: 'SCENE 05 // COURTSIDE DESCENT',
      title: 'HARDWOOD & ELECTRIC LIGHT.',
      desc: 'Mirror-finished maple meets embedded cyan LED sidelines through drifting atmospheric fog.',
      wash: 'radial-gradient(circle at 50% 70%, rgba(56,189,248,0.28), transparent 62%)'
    },
    {
      min: 0.69,
      max: 0.81,
      tag: 'SCENE 06 // IGNITION SEQUENCE',
      title: 'LIGHTING SURGES TO LIFE.',
      desc: 'Deep navy transitions to full-spectrum electric blue as overhead spotlights lock onto tip-off.',
      wash: 'radial-gradient(circle at 50% 42%, rgba(56,189,248,0.36), transparent 68%)'
    },
    {
      min: 0.81,
      max: 0.90,
      tag: 'SCENE 07 // 360° AERIAL VIEW',
      title: 'SYMMETRY FROM ABOVE.',
      desc: 'Concentric illuminated rings encircle the center court from the apex of the Arena X dome.',
      wash: 'radial-gradient(circle at 50% 50%, rgba(14,165,233,0.28), transparent 68%)'
    },
    {
      min: 0.90,
      max: 1.01,
      tag: 'SCENE 08 // CENTER COURT FINALE',
      title: 'BUILT FOR LEGENDS.',
      desc: 'Every seat places you inside the energy of the game.',
      wash: 'radial-gradient(circle at 50% 50%, rgba(56,189,248,0.38), transparent 72%)'
    }
  ];

  function frameUrl(index) {
    const clamped = Math.max(1, Math.min(TOTAL_FRAMES, index));
    return `assets/frames/frame_${String(clamped).padStart(3, '0')}.jpg`;
  }

  function initScrollExperience() {
    const section = document.getElementById('experience');
    const canvas = document.getElementById('scroll-sequence-canvas');
    const fallbackImg = document.getElementById('scroll-fallback-img');
    const washEl = document.getElementById('scroll-lighting-wash');
    const progressEl = document.getElementById('scroll-sequence-progress');
    const indexEl = document.getElementById('scroll-scene-index');
    const beatCard = document.getElementById('scroll-beat-display');
    const beatTag = document.getElementById('scroll-beat-tag');
    const beatTitle = document.getElementById('scroll-beat-title');
    const beatDesc = document.getElementById('scroll-beat-desc');
    const finaleOverlay = document.getElementById('scroll-finale-overlay');
    const chapterDots = Array.from(document.querySelectorAll('.chapter-dot'));

    if (!section || !canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
    const frameCache = new Map();
    const queuedOrLoading = new Set();
    const loadQueue = [];
    let activeLoads = 0;

    let targetProgress = 0;
    let smoothProgress = 0;
    let lastDrawnFrame = -1;
    let activeSceneIndex = -1;
    let isSectionNearViewport = true;
    let rafId = null;
    let sectionTop = 0;
    let sectionScrollable = 1;

    function measureSection() {
      sectionTop = section.offsetTop;
      sectionScrollable = Math.max(1, section.offsetHeight - window.innerHeight);
    }

    function requestRender() {
      if (rafId === null) {
        rafId = requestAnimationFrame(renderLoop);
      }
    }

    function pumpQueue() {
      while (activeLoads < MAX_CONCURRENT_LOADS && loadQueue.length > 0) {
        const idx = loadQueue.shift();
        if (frameCache.has(idx)) {
          queuedOrLoading.delete(idx);
          continue;
        }
        activeLoads++;

        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          const finish = (bitmapOrImg) => {
            activeLoads--;
            queuedOrLoading.delete(idx);
            frameCache.set(idx, bitmapOrImg);
            if (lastDrawnFrame === -1 || Math.abs(idx - (Math.round(smoothProgress * (TOTAL_FRAMES - 1)) + 1)) <= 1) {
              requestRender();
            }
            pumpQueue();
          };

          if (typeof createImageBitmap === 'function') {
            createImageBitmap(img)
              .then(finish)
              .catch(() => finish(img));
          } else if (typeof img.decode === 'function') {
            img.decode().then(() => finish(img)).catch(() => finish(img));
          } else {
            finish(img);
          }
        };
        img.onerror = () => {
          activeLoads--;
          queuedOrLoading.delete(idx);
          pumpQueue();
        };
        img.src = frameUrl(idx);
      }
    }

    function enqueueFrame(idx, prioritize) {
      if (idx < 1 || idx > TOTAL_FRAMES) return;
      if (frameCache.has(idx) || queuedOrLoading.has(idx)) return;
      queuedOrLoading.add(idx);
      if (prioritize) {
        loadQueue.unshift(idx);
      } else {
        loadQueue.push(idx);
      }
      pumpQueue();
    }

    function preloadWindow(centerFrame) {
      enqueueFrame(centerFrame, true);
      for (let offset = 1; offset <= BUFFER_RADIUS; offset++) {
        enqueueFrame(centerFrame + offset, offset <= 3);
        enqueueFrame(centerFrame - offset, offset <= 3);
      }
    }

    function drawFrameCover(drawable) {
      const cw = canvas.width;
      const ch = canvas.height;
      const iw = drawable.width || drawable.naturalWidth || cw;
      const ih = drawable.height || drawable.naturalHeight || ch;
      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (cw - dw) * 0.5;
      const dy = (ch - dh) * 0.5;
      ctx.drawImage(drawable, dx, dy, dw, dh);
    }

    function findNearestLoaded(targetIdx) {
      if (frameCache.has(targetIdx)) return frameCache.get(targetIdx);
      for (let d = 1; d < TOTAL_FRAMES; d++) {
        if (frameCache.has(targetIdx - d)) return frameCache.get(targetIdx - d);
        if (frameCache.has(targetIdx + d)) return frameCache.get(targetIdx + d);
      }
      return null;
    }

    function resizeCanvas() {
      measureSection();
      const rect = canvas.getBoundingClientRect();
      const scaleLimit = Math.min(1, 960 / Math.max(1, rect.width));
      const w = Math.max(480, Math.round(rect.width * scaleLimit));
      const h = Math.max(270, Math.round(rect.height * scaleLimit));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        lastDrawnFrame = -1;
        requestRender();
      }
    }

    function updateNarrative(p) {
      let sceneIdx = SCENES.findIndex((s) => p >= s.min && p < s.max);
      if (sceneIdx === -1) sceneIdx = SCENES.length - 1;

      if (sceneIdx !== activeSceneIndex) {
        activeSceneIndex = sceneIdx;
        const s = SCENES[sceneIdx];
        if (indexEl) indexEl.textContent = String(sceneIdx + 1).padStart(2, '0');
        if (beatTag) beatTag.textContent = s.tag;
        if (beatTitle) beatTitle.textContent = s.title;
        if (beatDesc) beatDesc.textContent = s.desc;
        if (washEl) washEl.style.background = s.wash;

        chapterDots.forEach((dot, i) => {
          dot.classList.toggle('active', i === sceneIdx);
        });
      }

      const showFinale = p >= 0.89;
      if (beatCard) beatCard.classList.toggle('is-hidden', showFinale);
      if (finaleOverlay) {
        finaleOverlay.classList.toggle('is-visible', showFinale);
        finaleOverlay.setAttribute('aria-hidden', showFinale ? 'false' : 'true');
      }
    }

    function computeScrollProgress() {
      const raw = (window.scrollY - sectionTop) / sectionScrollable;
      return Math.max(0, Math.min(1, raw));
    }

    chapterDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        measureSection();
        const p = parseFloat(dot.dataset.progress || '0');
        const targetY = sectionTop + p * sectionScrollable;
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      });
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          isSectionNearViewport = entries[0].isIntersecting;
          if (isSectionNearViewport) {
            measureSection();
            const approxFrame = Math.max(1, Math.round(targetProgress * (TOTAL_FRAMES - 1)) + 1);
            preloadWindow(approxFrame);
            requestRender();
          }
        },
        { rootMargin: '650px 0px 650px 0px' }
      );
      io.observe(section);
    }

    for (let i = 1; i <= INITIAL_PRELOAD; i++) enqueueFrame(i, false);

    window.addEventListener(
      'scroll',
      () => {
        targetProgress = computeScrollProgress();
        if (isSectionNearViewport) {
          requestRender();
        }
      },
      { passive: true }
    );

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function renderLoop() {
      rafId = null;

      if (prefersReducedMotion) {
        smoothProgress = targetProgress;
      } else {
        smoothProgress += (targetProgress - smoothProgress) * 0.12;
      }

      const delta = Math.abs(targetProgress - smoothProgress);
      if (delta < 0.0004) {
        smoothProgress = targetProgress;
      }

      const frameIdx = Math.max(1, Math.min(TOTAL_FRAMES, Math.round(smoothProgress * (TOTAL_FRAMES - 1)) + 1));

      if (isSectionNearViewport) {
        preloadWindow(frameIdx);
      }

      if (frameIdx !== lastDrawnFrame) {
        const drawable = findNearestLoaded(frameIdx);
        if (drawable) {
          drawFrameCover(drawable);
          lastDrawnFrame = frameIdx;
          if (fallbackImg) fallbackImg.style.opacity = '0';
        }
      }

      if (progressEl) {
        progressEl.style.transform = `scaleX(${smoothProgress.toFixed(4)})`;
      }
      updateNarrative(smoothProgress);

      if (delta >= 0.0004 && isSectionNearViewport) {
        rafId = requestAnimationFrame(renderLoop);
      }
    }

    targetProgress = computeScrollProgress();
    requestRender();
  }

  document.addEventListener('DOMContentLoaded', initScrollExperience);
})();

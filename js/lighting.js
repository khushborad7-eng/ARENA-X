/* ==========================================================================
   ARENA X — Section 04: Lighting Show Controller & Atmospheric Particle Engines
   ========================================================================== */

(function () {
  'use strict';

  const LIGHTING_SCENES = {
    blackout: {
      label: 'PRE-GAME BLACKOUT',
      desc: 'Stadium bowl drops into deep obsidian darkness, leaving only glowing sideline perimeter strips active.',
      kelvin: '4800K',
      lux: '1,100 LX',
      fog: '55%'
    },
    surge: {
      label: 'TIP-OFF SURGE',
      desc: 'Dual overhead volumetric shafts converge on center court while electric cyan floor strips reflect across polished maple.',
      kelvin: '6800K',
      lux: '4,200 LX',
      fog: '42%'
    },
    pulse: {
      label: 'HALFTIME PULSE',
      desc: 'Synchronized radial energy waves pulse from the center court halo outward across all 18,500 seats.',
      kelvin: '7400K',
      lux: '5,600 LX',
      fog: '48%'
    },
    finale: {
      label: 'CHAMPIONSHIP FINALE',
      desc: 'Full 144-fixture spotlight rig sweeps across the rafters at peak output with illuminated mist.',
      kelvin: '8200K',
      lux: '7,800 LX',
      fog: '62%'
    }
  };

  /* ----------------------------------------------------------------------
     Lightweight Canvas Particle Engine (Paused off-screen via Observer)
     ---------------------------------------------------------------------- */
  function createParticleSystem(canvasId, options) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    const count = window.innerWidth < 768 ? Math.floor(options.count * 0.5) : options.count;
    let particles = [];
    let isVisible = true;
    let rafId = null;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(320, rect.width);
      canvas.height = Math.max(240, rect.height);
    }

    function seed() {
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * options.maxRadius + 0.6,
        vx: (Math.random() - 0.5) * options.speedX,
        vy: -Math.random() * options.speedY - 0.08,
        alpha: Math.random() * 0.55 + 0.15
      }));
    }

    function tick() {
      if (!isVisible) {
        rafId = null;
        return;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -10) p.x = canvas.width + 10;
        if (p.x > canvas.width + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${options.color}, ${p.alpha})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(tick);
    }

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        isVisible = entries[0].isIntersecting;
        if (isVisible && !rafId) rafId = requestAnimationFrame(tick);
      });
      obs.observe(canvas);
    }

    window.addEventListener('resize', () => {
      resize();
      seed();
    });

    resize();
    seed();
    rafId = requestAnimationFrame(tick);
  }

  /* ----------------------------------------------------------------------
     Interactive Lighting Presets & Intensity Slider
     ---------------------------------------------------------------------- */
  function initLightingControls() {
    const section = document.getElementById('lighting-show');
    if (!section) return;

    const presetBtns = Array.from(document.querySelectorAll('.lighting-preset-btn'));
    const autoBtn = document.getElementById('lighting-auto-btn');
    const slider = document.getElementById('beam-intensity');
    const sliderVal = document.getElementById('beam-intensity-val');

    const sceneLabel = document.getElementById('lighting-scene-label');
    const sceneDesc = document.getElementById('lighting-scene-desc');
    const kelvinEl = document.getElementById('metric-kelvin');
    const luxEl = document.getElementById('metric-lux');
    const fogEl = document.getElementById('metric-fog');

    const modes = Object.keys(LIGHTING_SCENES);
    let currentMode = 'surge';
    let autoCycle = true;
    let cycleTimer = null;

    function applyMode(mode) {
      if (!LIGHTING_SCENES[mode]) return;
      currentMode = mode;
      section.setAttribute('data-lighting-mode', mode);

      presetBtns.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
      });

      const data = LIGHTING_SCENES[mode];
      if (sceneLabel) sceneLabel.textContent = data.label;
      if (sceneDesc) sceneDesc.textContent = data.desc;
      if (kelvinEl) kelvinEl.textContent = data.kelvin;
      if (luxEl) luxEl.textContent = data.lux;
      if (fogEl) fogEl.textContent = data.fog;
    }

    function startAutoCycle() {
      stopAutoCycle();
      if (!autoCycle) return;
      cycleTimer = setInterval(() => {
        const nextIdx = (modes.indexOf(currentMode) + 1) % modes.length;
        applyMode(modes[nextIdx]);
      }, 4500);
    }

    function stopAutoCycle() {
      if (cycleTimer) {
        clearInterval(cycleTimer);
        cycleTimer = null;
      }
    }

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        autoCycle = false;
        stopAutoCycle();
        if (autoBtn) {
          autoBtn.classList.remove('active');
          autoBtn.setAttribute('aria-pressed', 'false');
          autoBtn.textContent = 'AUTO CYCLE: OFF';
        }
        applyMode(btn.dataset.mode);
      });
    });

    if (autoBtn) {
      autoBtn.addEventListener('click', () => {
        autoCycle = !autoCycle;
        autoBtn.classList.toggle('active', autoCycle);
        autoBtn.setAttribute('aria-pressed', autoCycle ? 'true' : 'false');
        autoBtn.textContent = autoCycle ? 'AUTO CYCLE: ON' : 'AUTO CYCLE: OFF';
        if (autoCycle) startAutoCycle();
        else stopAutoCycle();
      });
    }

    if (slider) {
      slider.addEventListener('input', () => {
        const pct = parseInt(slider.value, 10);
        if (sliderVal) sliderVal.textContent = `${pct}%`;
        document.documentElement.style.setProperty('--beam-intensity', (pct / 100).toFixed(2));
      });
    }

    applyMode('surge');
    startAutoCycle();
  }

  document.addEventListener('DOMContentLoaded', () => {
    createParticleSystem('hero-particles', {
      count: 64,
      maxRadius: 1.9,
      speedX: 0.28,
      speedY: 0.45,
      color: '125, 211, 252'
    });

    createParticleSystem('lighting-dust-canvas', {
      count: 55,
      maxRadius: 2.1,
      speedX: 0.35,
      speedY: 0.25,
      color: '186, 230, 253'
    });

    initLightingControls();
  });
})();

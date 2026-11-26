/* ==========================================================================
   ARENA X — Section 05: 3D Stadium Showcase, Hotspots, Tilt Cards & Counters
   ========================================================================== */

(function () {
  'use strict';

  const ANGLES = {
    bowl: {
      src: 'assets/images/hero-stadium.jpg',
      alt: 'ARENA X Main Bowl Perspective',
      defaultHotspot: 'halo'
    },
    upper: {
      src: 'assets/images/arena-interior.jpg',
      alt: 'ARENA X Upper Deck Perspective',
      defaultHotspot: 'canopy'
    },
    court: {
      src: 'assets/images/stadium-closeup.jpg',
      alt: 'ARENA X Courtside Hardwood Perspective',
      defaultHotspot: 'court'
    },
    aerial: {
      src: 'assets/images/stadium-aerial.jpg',
      alt: 'ARENA X Aerial Dome Perspective',
      defaultHotspot: 'halo'
    },
    entrance: {
      src: 'assets/images/stadium-entrance.jpg',
      alt: 'ARENA X Illuminated Plaza Entrance',
      defaultHotspot: 'suites'
    }
  };

  const HOTSPOTS = {
    halo: {
      badge: 'ARCHITECTURAL SPEC // 01',
      title: '360° KINETIC LED HALO',
      desc: 'Suspended ribbon arrays wrap the entire arena perimeter with 12-bit electric-blue illumination synchronized to live play.'
    },
    court: {
      badge: 'SURFACE TECH // 02',
      title: 'OPTICAL HARDWOOD COURT',
      desc: 'High-gloss championship maple inlaid with programmable cyan LED sideline channels and real-time player tracking sensors.'
    },
    suites: {
      badge: 'HOSPITALITY // 03',
      title: 'OBSIDIAN VIP SUITES',
      desc: 'Acoustic glass skyboxes suspended above the lower bowl with private culinary concierge and zero-glare court sightlines.'
    },
    canopy: {
      badge: 'STRUCTURAL RIG // 04',
      title: 'ACOUSTIC TRUSS CANOPY',
      desc: 'Long-span dark titanium roof trusses house 144 volumetric spotlights and directional spatial sound arrays.'
    }
  };

  function init3DStadiumStage() {
    const card = document.getElementById('stadium-3d-card');
    const imgEl = document.getElementById('stadium-angle-img');
    const angleTabs = Array.from(document.querySelectorAll('.angle-tab'));
    const hotspotBtns = Array.from(document.querySelectorAll('.hotspot-marker'));

    const badgeEl = document.getElementById('hotspot-badge');
    const titleEl = document.getElementById('hotspot-title');
    const descEl = document.getElementById('hotspot-desc');

    function selectHotspot(key) {
      const spec = HOTSPOTS[key];
      if (!spec) return;
      hotspotBtns.forEach((b) => b.classList.toggle('active', b.dataset.hotspot === key));
      if (badgeEl) badgeEl.textContent = spec.badge;
      if (titleEl) titleEl.textContent = spec.title;
      if (descEl) descEl.textContent = spec.desc;
    }

    hotspotBtns.forEach((btn) => {
      btn.addEventListener('click', () => selectHotspot(btn.dataset.hotspot));
    });

    angleTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const angleKey = tab.dataset.angle;
        const angle = ANGLES[angleKey];
        if (!angle || !imgEl) return;

        angleTabs.forEach((t) => {
          const isActive = t === tab;
          t.classList.toggle('active', isActive);
          t.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });

        imgEl.classList.add('is-switching');
        setTimeout(() => {
          imgEl.src = angle.src;
          imgEl.alt = angle.alt;
          imgEl.classList.remove('is-switching');
        }, 180);

        selectHotspot(angle.defaultHotspot);
      });
    });

    // 3D Perspective Rotation + Specular Glare on Desktop Pointer
    const isDesktopPointer = window.matchMedia('(min-width: 992px) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (card && isDesktopPointer && !reduced) {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rotY = (px - 0.5) * 9;
        const rotX = (0.5 - py) * 7;

        card.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
        card.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'rotateX(0deg) rotateY(0deg)';
      });
    }
  }

  /* ----------------------------------------------------------------------
     3D Tilt Cards (Events & Premium Hospitality)
     ---------------------------------------------------------------------- */
  function initTiltCards() {
    const isFinePointer = window.matchMedia('(min-width: 992px) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || reduced) return;

    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rotY = (px - 0.5) * 10;
        const rotX = (0.5 - py) * 8;
        card.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ----------------------------------------------------------------------
     Animated Stadium Stat Counters
     ---------------------------------------------------------------------- */
  function initStatCounters() {
    const grid = document.getElementById('stadium-stats-grid');
    if (!grid) return;

    const counters = Array.from(grid.querySelectorAll('.stat-number'));
    let hasAnimated = false;

    const formatNumber = (val, el) => {
      const suffix = el.dataset.suffix || '';
      if (el.dataset.format === 'comma') {
        return `${val.toLocaleString('en-US')}${suffix}`;
      }
      return `${val}${suffix}`;
    };

    const runCounters = () => {
      if (hasAnimated) return;
      hasAnimated = true;

      const duration = 1400;
      const start = performance.now();

      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);

        counters.forEach((el) => {
          const target = parseInt(el.dataset.target || '0', 10);
          el.textContent = formatNumber(Math.round(target * eased), el);
        });

        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            runCounters();
            obs.disconnect();
          }
        },
        { threshold: 0.25 }
      );
      obs.observe(grid);
    } else {
      runCounters();
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    init3DStadiumStage();
    initTiltCards();
    initStatCounters();
  });
})();

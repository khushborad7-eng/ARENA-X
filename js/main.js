/* ==========================================================================
   ARENA X — Main Orchestration, Preloader, Navigation, Reveals & Shared Bus
   ========================================================================== */

(function () {
  'use strict';

  // Shared application state & lightweight pub-sub for cross-section syncing
  window.ArenaX = {
    state: {
      selectedEventId: 'championship',
      selectedTier: 'courtside',
      selectedSectionId: 'CRT-NORTH',
      selectedSectionName: 'Courtside Row A — North Floor'
    },
    listeners: {},
    on(eventName, cb) {
      if (!this.listeners[eventName]) this.listeners[eventName] = [];
      this.listeners[eventName].push(cb);
    },
    emit(eventName, payload) {
      (this.listeners[eventName] || []).forEach((cb) => cb(payload));
    }
  };

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----------------------------------------------------------------------
     1. Cinematic Preloader (Short, responsive, never traps visitors)
     ---------------------------------------------------------------------- */
  function initPreloader() {
    const preloader = document.getElementById('preloader');
    const bar = document.getElementById('preloader-bar');
    const percentEl = document.getElementById('preloader-percent');
    const skipBtn = document.getElementById('preloader-skip');

    if (!preloader) {
      document.body.classList.remove('is-loading');
      document.body.classList.add('hero-ready');
      return;
    }

    let progress = 0;
    let dismissed = false;

    const finishPreloader = () => {
      if (dismissed) return;
      dismissed = true;
      if (bar) bar.style.width = '100%';
      if (percentEl) percentEl.textContent = '100%';
      preloader.classList.add('is-done');
      document.body.classList.remove('is-loading');
      requestAnimationFrame(() => {
        document.body.classList.add('hero-ready');
      });
    };

    if (skipBtn) {
      skipBtn.addEventListener('click', finishPreloader);
    }

    if (prefersReducedMotion) {
      finishPreloader();
      return;
    }

    const startTime = performance.now();
    const minDuration = 950; // Crisp sub-1s cinematic intro

    const tick = (now) => {
      if (dismissed) return;
      const elapsed = now - startTime;
      const ratio = Math.min(1, elapsed / minDuration);
      progress = Math.round(ratio * 100);
      if (bar) bar.style.width = `${progress}%`;
      if (percentEl) percentEl.textContent = `${String(progress).padStart(2, '0')}%`;

      if (ratio < 1) {
        requestAnimationFrame(tick);
      } else {
        setTimeout(finishPreloader, 160);
      }
    };

    requestAnimationFrame(tick);
  }

  /* ----------------------------------------------------------------------
     2. Sticky Header, Scroll Progress, Back-to-Top & Nav ScrollSpy
     ---------------------------------------------------------------------- */
  function initNavigationAndProgress() {
    const header = document.getElementById('main-header');
    const topBar = document.getElementById('top-progress-bar');
    const backToTop = document.getElementById('back-to-top');
    const navLinks = Array.from(document.querySelectorAll('.arena-nav-links .nav-link'));
    const navCollapse = document.getElementById('arenaNavMenu');

    const sections = ['hero', 'experience', 'stadium', 'events', 'booking']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    // Close mobile collapse menu on link click
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        if (navCollapse && navCollapse.classList.contains('show') && window.bootstrap) {
          const instance = window.bootstrap.Collapse.getOrCreateInstance(navCollapse);
          instance.hide();
        }
      });
    });

    if (backToTop) {
      backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    }

    let ticking = false;
    const updateScrollUI = () => {
      ticking = false;
      const scrollY = window.scrollY || window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;

      if (topBar) topBar.style.width = `${pct.toFixed(2)}%`;
      if (header) header.classList.toggle('is-scrolled', scrollY > 40);
      if (backToTop) backToTop.classList.toggle('is-visible', scrollY > 520);

      // Determine active section
      const probeY = scrollY + window.innerHeight * 0.35;
      let activeId = 'hero';
      sections.forEach((sec) => {
        if (sec.offsetTop <= probeY) activeId = sec.id;
      });
      navLinks.forEach((link) => {
        link.classList.toggle('active', link.dataset.section === activeId);
      });
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateScrollUI);
        }
      },
      { passive: true }
    );
    updateScrollUI();
  }

  /* ----------------------------------------------------------------------
     3. IntersectionObserver Scroll Reveals
     ---------------------------------------------------------------------- */
  function initScrollReveals() {
    const items = document.querySelectorAll('.reveal-on-scroll');
    if (!items.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ----------------------------------------------------------------------
     4. Mouse-Following Light Halo, Hero Parallax & Magnetic Buttons
     ---------------------------------------------------------------------- */
  function initPointerInteractions() {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer || prefersReducedMotion) return;

    document.body.classList.add('has-pointer');
    const mouseLight = document.getElementById('mouse-light');
    const heroLayer = document.getElementById('hero-parallax-layer');

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.4;
    let curX = targetX;
    let curY = targetY;
    let pointerRaf = null;

    const animatePointer = () => {
      pointerRaf = null;
      curX += (targetX - curX) * 0.16;
      curY += (targetY - curY) * 0.16;

      if (mouseLight) {
        mouseLight.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
      }

      if (heroLayer && window.scrollY < window.innerHeight) {
        const nx = (curX / window.innerWidth - 0.5) * -18;
        const ny = (curY / window.innerHeight - 0.5) * -12;
        heroLayer.style.transform = `translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0)`;
      }

      if (Math.abs(targetX - curX) > 0.35 || Math.abs(targetY - curY) > 0.35) {
        pointerRaf = requestAnimationFrame(animatePointer);
      }
    };

    window.addEventListener(
      'mousemove',
      (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        if (pointerRaf === null) {
          pointerRaf = requestAnimationFrame(animatePointer);
        }
      },
      { passive: true }
    );

    // Subtle magnetic button hover
    document.querySelectorAll('.magnetic-btn').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * 0.16;
        const dy = (e.clientY - rect.top - rect.height / 2) * 0.22;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ----------------------------------------------------------------------
     5. Footer Contact Concierge Modal & Form
     ---------------------------------------------------------------------- */
  function initContactModal() {
    const openBtn = document.getElementById('open-contact-btn');
    const modalEl = document.getElementById('contactModal');
    const form = document.getElementById('contact-demo-form');
    const statusBox = document.getElementById('contact-status');

    if (openBtn && modalEl && window.bootstrap) {
      const modal = window.bootstrap.Modal.getOrCreateInstance(modalEl);
      openBtn.addEventListener('click', () => {
        if (statusBox) statusBox.hidden = true;
        modal.show();
      });
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (statusBox) statusBox.hidden = false;
        form.reset();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initPreloader();
    initNavigationAndProgress();
    initScrollReveals();
    initPointerInteractions();
    initContactModal();
  });
})();

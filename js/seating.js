/* ==========================================================================
   ARENA X — Section 06: Interactive SVG Stadium Seating Map
   ========================================================================== */

(function () {
  'use strict';

  const TIER_LABELS = {
    courtside: 'COURTSIDE',
    vip: 'VIP SUITE',
    premium: 'LOWER PREMIUM',
    standard: 'UPPER STANDARD'
  };

  function initSeatingMap() {
    const svg = document.getElementById('arena-seating-svg');
    if (!svg) return;

    const sections = Array.from(svg.querySelectorAll('.seat-section'));
    const filterPills = Array.from(document.querySelectorAll('.filter-pill'));

    const previewImg = document.getElementById('seat-preview-img');
    const tierBadge = document.getElementById('seat-tier-badge');
    const nameEl = document.getElementById('seat-section-name');
    const codeEl = document.getElementById('seat-section-code');
    const priceEl = document.getElementById('seat-price-val');
    const availEl = document.getElementById('seat-avail-val');
    const reserveBtn = document.getElementById('seat-to-booking-btn');

    let currentSelection = {
      id: 'CRT-NORTH',
      name: 'Courtside Row A — North Floor',
      tier: 'courtside',
      price: 680,
      available: 8
    };

    function selectSection(el) {
      sections.forEach((s) => s.classList.remove('active'));
      el.classList.add('active');

      const { id, name, tier, price, available, view } = el.dataset;
      currentSelection = {
        id,
        name,
        tier,
        price: parseInt(price || '115', 10),
        available: parseInt(available || '10', 10)
      };

      if (previewImg && view) previewImg.src = view;
      if (tierBadge) tierBadge.textContent = TIER_LABELS[tier] || tier.toUpperCase();
      if (nameEl) nameEl.textContent = name;
      if (codeEl) codeEl.textContent = `ID: ${id} // ${TIER_LABELS[tier] || 'ARENA BOWL'}`;
      if (priceEl) priceEl.textContent = `$${currentSelection.price}`;
      if (availEl) availEl.textContent = `${currentSelection.available} LEFT`;

      if (window.ArenaX) {
        window.ArenaX.state.selectedTier = tier;
        window.ArenaX.state.selectedSectionId = id;
        window.ArenaX.state.selectedSectionName = name;
        window.ArenaX.emit('seatSelected', currentSelection);
      }
    }

    sections.forEach((sec) => {
      sec.addEventListener('click', () => selectSection(sec));
      sec.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectSection(sec);
        }
      });
    });

    // Tier Filter Pills
    filterPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const tier = pill.dataset.tier;
        filterPills.forEach((p) => p.classList.toggle('active', p === pill));

        sections.forEach((sec) => {
          const match = tier === 'all' || sec.dataset.tier === tier;
          sec.classList.toggle('is-dimmed', !match);
        });

        if (tier !== 'all') {
          const firstMatch = sections.find((s) => s.dataset.tier === tier);
          if (firstMatch) selectSection(firstMatch);
        }
      });
    });

    // Reserve Button -> Sync to Booking & Smooth Scroll
    if (reserveBtn) {
      reserveBtn.addEventListener('click', () => {
        if (window.ArenaX) {
          window.ArenaX.emit('seatSelected', currentSelection);
        }
        const bookingEl = document.getElementById('booking');
        if (bookingEl) bookingEl.scrollIntoView({ behavior: 'smooth' });
      });
    }

    // Listen for external tier switches from the Booking Configurator
    if (window.ArenaX) {
      window.ArenaX.on('tierChangedFromBooking', (tier) => {
        const match = sections.find((s) => s.dataset.tier === tier);
        if (match && match.dataset.id !== currentSelection.id) {
          selectSection(match);
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', initSeatingMap);
})();

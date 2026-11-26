/* ==========================================================================
   ARENA X — Sections 07 & 08: Events Modal & Interactive Ticket Booking Flow
   ========================================================================== */

(function () {
  'use strict';

  const EVENTS = {
    championship: {
      title: 'CHAMPIONSHIP NIGHT',
      date: 'Dec 14, 2026',
      venue: 'Main Bowl',
      doors: '18:30 EST',
      startingPrice: 185,
      img: 'assets/images/hero-stadium.jpg',
      desc: 'Headline championship clash beneath full 360° kinetic LED choreography, player tunnel pyro-free light beams, and live halftime spatial showcase.'
    },
    finals: {
      title: 'BASKETBALL FINALS',
      date: 'Jan 22, 2027',
      venue: 'Center Court',
      doors: '19:00 EST',
      startingPrice: 240,
      img: 'assets/images/stadium-closeup.jpg',
      desc: 'Winner-take-all finals battle on the illuminated optical maple court with courtside telemetry and panoramic broadcast acoustics.'
    },
    allstar: {
      title: 'ALL STAR SHOWDOWN',
      date: 'Feb 18, 2027',
      venue: '360° Dome',
      doors: '18:00 EST',
      startingPrice: 145,
      img: 'assets/images/crowd-experience.jpg',
      desc: 'League icons converge for a high-tempo showcase featuring skill challenges, holographic intros, and nonstop crowd energy.'
    },
    cup: {
      title: 'INTERNATIONAL ARENA CUP',
      date: 'Mar 09, 2027',
      venue: 'Global Stage',
      doors: '17:30 EST',
      startingPrice: 115,
      img: 'assets/images/stadium-aerial.jpg',
      desc: 'Continental champions collide inside Arena X in a multi-round international tournament under full-dome blue lighting.'
    }
  };

  const TIERS = {
    courtside: { label: 'Courtside Floor', price: 680, defaultSection: 'CRT-NORTH' },
    vip: { label: 'VIP Skybox Suite', price: 490, defaultSection: 'VIP-WEST' },
    premium: { label: 'Lower Bowl Premium', price: 265, defaultSection: 'PRM-101' },
    standard: { label: 'Upper Bowl Standard', price: 115, defaultSection: 'STD-201' }
  };

  const LOUNGE_UPGRADE_PRICE = 75;
  const FEE_RATE = 0.08;

  function formatMoney(num) {
    return `$${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  function initEventsAndBooking() {
    let selectedEvent = 'championship';
    let selectedTier = 'courtside';
    let selectedSection = 'CRT-NORTH';
    let quantity = 2;
    let loungeUpgrade = false;
    let activeModalEvent = 'championship';

    const eventChoiceBtns = Array.from(document.querySelectorAll('#booking-event-options .booking-choice'));
    const tierChoiceBtns = Array.from(document.querySelectorAll('#booking-tier-options .booking-choice'));
    const qtyDecBtn = document.getElementById('qty-decrease');
    const qtyIncBtn = document.getElementById('qty-increase');
    const qtyDisplay = document.getElementById('qty-value');
    const loungeCheckbox = document.getElementById('lounge-upgrade');

    // Summary elements
    const sumGuest = document.getElementById('summary-guest');
    const sumEvent = document.getElementById('summary-event');
    const sumDate = document.getElementById('summary-date');
    const sumTier = document.getElementById('summary-tier');
    const sumSection = document.getElementById('summary-section');
    const sumQty = document.getElementById('summary-qty');
    const sumUnit = document.getElementById('summary-unit');
    const sumSubtotal = document.getElementById('summary-subtotal');
    const sumAddonRow = document.getElementById('summary-addon-row');
    const sumAddon = document.getElementById('summary-addon');
    const sumFees = document.getElementById('summary-fees');
    const sumTotal = document.getElementById('summary-total');

    // Step 04 Attendee input fields
    const guestNameInput = document.getElementById('guest-name');
    const guestMobileInput = document.getElementById('guest-mobile');
    const guestEmailInput = document.getElementById('guest-email');
    const guestGateSelect = document.getElementById('guest-city');
    const guestNotesInput = document.getElementById('guest-notes');
    const fillDemoGuestBtn = document.getElementById('fill-demo-guest-btn');
    const bookingErrorBox = document.getElementById('booking-form-error');

    const confirmBtn = document.getElementById('confirm-booking-btn');
    const confirmModalEl = document.getElementById('bookingConfirmModal');
    const doneBtn = document.getElementById('booking-done-btn');
    const passCard = document.getElementById('digital-ticket-pass');
    const summaryPanel = document.querySelector('.summary-panel');
    const toastEl = document.getElementById('booking-toast');
    const toastText = document.getElementById('booking-toast-text');
    const resetDemoBtn = document.getElementById('reset-demo-btn');
    let toastTimer = null;

    function showConfirmationToast(message) {
      if (!toastEl) return;
      if (toastText && message) toastText.textContent = message;
      toastEl.classList.add('is-visible');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toastEl.classList.remove('is-visible');
      }, 3200);
    }

    function renderBookingSummary() {
      const ev = EVENTS[selectedEvent] || EVENTS.championship;
      const tier = TIERS[selectedTier] || TIERS.courtside;

      const baseSubtotal = tier.price * quantity;
      const addonTotal = loungeUpgrade ? LOUNGE_UPGRADE_PRICE * quantity : 0;
      const fees = (baseSubtotal + addonTotal) * FEE_RATE;
      const total = baseSubtotal + addonTotal + fees;

      eventChoiceBtns.forEach((b) => b.classList.toggle('active', b.dataset.event === selectedEvent));
      tierChoiceBtns.forEach((b) => b.classList.toggle('active', b.dataset.tier === selectedTier));

      if (qtyDisplay) qtyDisplay.textContent = String(quantity);
      if (sumGuest) {
        const gName = (guestNameInput?.value || '').trim();
        sumGuest.textContent = gName || 'Enter attendee details';
      }
      if (sumEvent) sumEvent.textContent = ev.title;
      if (sumDate) sumDate.textContent = `${ev.date} · ${ev.venue}`;
      if (sumTier) sumTier.textContent = tier.label;
      if (sumSection) sumSection.textContent = selectedSection;
      if (sumQty) sumQty.textContent = String(quantity);
      if (sumUnit) sumUnit.textContent = `$${tier.price}`;
      if (sumSubtotal) sumSubtotal.textContent = formatMoney(baseSubtotal);

      if (sumAddonRow) sumAddonRow.hidden = !loungeUpgrade;
      if (sumAddon) sumAddon.textContent = formatMoney(addonTotal);
      if (sumFees) sumFees.textContent = formatMoney(fees);
      if (sumTotal) sumTotal.textContent = formatMoney(total);
    }

    // Event buttons in Step 01
    eventChoiceBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedEvent = btn.dataset.event;
        renderBookingSummary();
      });
    });

    // Tier buttons in Step 02
    tierChoiceBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedTier = btn.dataset.tier;
        selectedSection = (TIERS[selectedTier] && TIERS[selectedTier].defaultSection) || 'CRT-NORTH';
        renderBookingSummary();
        if (window.ArenaX) {
          window.ArenaX.emit('tierChangedFromBooking', selectedTier);
        }
      });
    });

    // Quantity controls
    if (qtyDecBtn) {
      qtyDecBtn.addEventListener('click', () => {
        if (quantity > 1) {
          quantity -= 1;
          renderBookingSummary();
        }
      });
    }

    if (qtyIncBtn) {
      qtyIncBtn.addEventListener('click', () => {
        if (quantity < 8) {
          quantity += 1;
          renderBookingSummary();
        }
      });
    }

    if (loungeCheckbox) {
      loungeCheckbox.addEventListener('change', () => {
        loungeUpgrade = loungeCheckbox.checked;
        renderBookingSummary();
      });
    }

    // Sync when a seat is clicked on the Section 06 SVG map
    if (window.ArenaX) {
      window.ArenaX.on('seatSelected', (seat) => {
        if (seat && TIERS[seat.tier]) {
          selectedTier = seat.tier;
          selectedSection = seat.id;
          renderBookingSummary();
        }
      });
    }

    // Attendee live sync + prefill from Demo Sign-In session or 1-click button
    function prefillAttendee(user) {
      if (!user) return;
      if (guestNameInput && !guestNameInput.value.trim()) guestNameInput.value = user.name || '';
      if (guestMobileInput && !guestMobileInput.value.trim()) guestMobileInput.value = user.mobile || '';
      if (guestEmailInput && !guestEmailInput.value.trim()) guestEmailInput.value = user.email || '';
      renderBookingSummary();
    }

    if (window.ArenaXAuth && typeof window.ArenaXAuth.getUser === 'function') {
      prefillAttendee(window.ArenaXAuth.getUser());
    }

    if (guestNameInput) {
      guestNameInput.addEventListener('input', renderBookingSummary);
    }

    if (fillDemoGuestBtn) {
      fillDemoGuestBtn.addEventListener('click', () => {
        if (guestNameInput) guestNameInput.value = 'Alex Mercer';
        if (guestMobileInput) guestMobileInput.value = '+1 (555) 234-8910';
        if (guestEmailInput) guestEmailInput.value = 'alex.mercer@arenax.demo';
        if (guestNotesInput && !guestNotesInput.value.trim()) guestNotesInput.value = 'Digital Pass Wallet + Aisle Access';
        if (bookingErrorBox) bookingErrorBox.hidden = true;
        renderBookingSummary();
      });
    }

    // Confirm Demo Booking -> Validate Attendee & Populate Complete Confirmation Modal
    if (confirmBtn && confirmModalEl && window.bootstrap) {
      const confirmModal = window.bootstrap.Modal.getOrCreateInstance(confirmModalEl);

      confirmBtn.addEventListener('click', () => {
        const guestName = (guestNameInput?.value || '').trim();
        const guestMobile = (guestMobileInput?.value || '').trim();
        const guestEmail = (guestEmailInput?.value || '').trim();
        const guestGate = guestGateSelect?.value || 'North Titanium Gate A';
        const guestNotes = (guestNotesInput?.value || '').trim() || 'Standard Digital Entry';

        if (bookingErrorBox) bookingErrorBox.hidden = true;
        if (!guestName || guestMobile.length < 7 || !guestEmail.includes('@')) {
          if (bookingErrorBox) {
            bookingErrorBox.textContent = 'Please complete Attendee Full Name, Mobile Number, and valid Email Address (or click FILL DEMO DETAILS).';
            bookingErrorBox.hidden = false;
          }
          if (!guestName && guestNameInput) guestNameInput.focus();
          else if (guestMobile.length < 7 && guestMobileInput) guestMobileInput.focus();
          else if (guestEmailInput) guestEmailInput.focus();
          return;
        }

        const ev = EVENTS[selectedEvent];
        const tier = TIERS[selectedTier];
        const baseSubtotal = tier.price * quantity;
        const addonTotal = loungeUpgrade ? LOUNGE_UPGRADE_PRICE * quantity : 0;
        const total = (baseSubtotal + addonTotal) * (1 + FEE_RATE);
        const passCode = `AX-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
        const issuedTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        document.getElementById('modal-event-name').textContent = ev.title;
        document.getElementById('modal-pass-code').textContent = passCode;
        document.getElementById('modal-event-date').textContent = `${ev.date} · ${ev.venue}`;
        document.getElementById('modal-tier-name').textContent = loungeUpgrade ? `${tier.label} + VIP Lounge` : tier.label;
        document.getElementById('modal-section-id').textContent = selectedSection;
        document.getElementById('modal-qty').textContent = `${quantity} ${quantity === 1 ? 'Ticket' : 'Tickets'}`;
        document.getElementById('modal-guest-name').textContent = guestName;
        document.getElementById('modal-guest-mobile').textContent = guestMobile;
        document.getElementById('modal-guest-email').textContent = guestEmail;
        document.getElementById('modal-guest-gate').textContent = guestGate;
        document.getElementById('modal-guest-notes').textContent = guestNotes;
        document.getElementById('modal-issued-at').textContent = issuedTime;
        document.getElementById('modal-total').textContent = formatMoney(total);

        if (passCard) passCard.classList.remove('is-confirmed-exit');
        if (doneBtn) {
          doneBtn.classList.remove('is-confirming');
          doneBtn.disabled = false;
          const label = doneBtn.querySelector('.done-btn-label');
          if (label) label.textContent = 'DONE';
        }
        confirmModal.show();
      });

      if (doneBtn) {
        doneBtn.addEventListener('click', () => {
          if (doneBtn.classList.contains('is-confirming')) return;
          doneBtn.disabled = true;
          doneBtn.classList.add('is-confirming');
          const label = doneBtn.querySelector('.done-btn-label');
          if (label) label.textContent = 'CONFIRMED';

          if (passCard) passCard.classList.add('is-confirmed-exit');

          const code = document.getElementById('modal-pass-code')?.textContent || 'AX-DEMO';
          setTimeout(() => {
            confirmModal.hide();
            if (summaryPanel) {
              summaryPanel.classList.remove('is-just-confirmed');
              void summaryPanel.offsetWidth;
              summaryPanel.classList.add('is-just-confirmed');
            }
            showConfirmationToast(`PASS ${code} CONFIRMED — DEMO READY`);
          }, 560);
        });
      }
    }

    if (resetDemoBtn) {
      resetDemoBtn.addEventListener('click', () => {
        selectedEvent = 'championship';
        selectedTier = 'courtside';
        selectedSection = 'CRT-NORTH';
        quantity = 2;
        loungeUpgrade = false;
        if (loungeCheckbox) loungeCheckbox.checked = false;
        if (bookingErrorBox) bookingErrorBox.hidden = true;
        renderBookingSummary();
      });
    }

    // Section 07 Event Cards -> Explore Modal & Book This Event Sync
    const eventModalEl = document.getElementById('eventDetailModal');
    const eventExploreBtns = Array.from(document.querySelectorAll('.btn-event-explore'));
    const eventBookBtn = document.getElementById('event-modal-book-btn');

    if (eventModalEl && window.bootstrap) {
      const eventModal = window.bootstrap.Modal.getOrCreateInstance(eventModalEl);

      eventExploreBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const evId = btn.dataset.eventId;
          const ev = EVENTS[evId];
          if (!ev) return;
          activeModalEvent = evId;

          document.getElementById('event-modal-date').textContent = ev.date.toUpperCase();
          document.getElementById('eventDetailLabel').textContent = ev.title;
          document.getElementById('event-modal-img').src = ev.img;
          document.getElementById('event-modal-desc').textContent = ev.desc;
          document.getElementById('event-modal-venue').textContent = ev.venue.toUpperCase();
          document.getElementById('event-modal-doors').textContent = ev.doors;
          document.getElementById('event-modal-price').textContent = `$${ev.startingPrice}`;

          eventModal.show();
        });
      });

      if (eventBookBtn) {
        eventBookBtn.addEventListener('click', () => {
          selectedEvent = activeModalEvent;
          renderBookingSummary();
          eventModal.hide();
          const bookingEl = document.getElementById('booking');
          if (bookingEl) bookingEl.scrollIntoView({ behavior: 'smooth' });
        });
      }
    }

    renderBookingSummary();
  }

  document.addEventListener('DOMContentLoaded', initEventsAndBooking);
})();

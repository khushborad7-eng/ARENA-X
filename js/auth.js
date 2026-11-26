/* ==========================================================================
   ARENA X — Frontend-Only Sign In & Demo Member Session (No Backend)
   Stores demo profile in localStorage to personalize navbar & booking form.
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'arenaXDemoUser';

  function getStoredUser() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function saveUser(user, persist) {
    try {
      const payload = JSON.stringify(user);
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(STORAGE_KEY);
      if (persist) {
        localStorage.setItem(STORAGE_KEY, payload);
      } else {
        sessionStorage.setItem(STORAGE_KEY, payload);
      }
    } catch (_) {
      // Ignore storage failures in restricted contexts
    }
  }

  function clearUser() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
  }

  window.ArenaXAuth = {
    getUser: getStoredUser,
    signOut: clearUser
  };

  /* ----------------------------------------------------------------------
     Main Index Page: Update Navbar Member State & Autofill Booking Form
     ---------------------------------------------------------------------- */
  function syncIndexNavbar() {
    const signInBtn = document.getElementById('nav-signin-btn');
    const memberPill = document.getElementById('nav-member-pill');
    const memberNameEl = document.getElementById('nav-member-name');
    const signOutBtn = document.getElementById('nav-signout-btn');

    if (!signInBtn && !memberPill) return;

    const user = getStoredUser();
    if (user) {
      if (signInBtn) signInBtn.hidden = true;
      if (memberPill) memberPill.hidden = false;
      if (memberNameEl) memberNameEl.textContent = user.name.split(' ')[0].toUpperCase();
    } else {
      if (signInBtn) signInBtn.hidden = false;
      if (memberPill) memberPill.hidden = true;
    }

    if (signOutBtn) {
      signOutBtn.addEventListener('click', () => {
        clearUser();
        syncIndexNavbar();
      });
    }
  }

  /* ----------------------------------------------------------------------
     Sign-In Page (signin.html): Tabs, Demo Autofill, Local Session Flow
     ---------------------------------------------------------------------- */
  function initSignInPage() {
    const signinForm = document.getElementById('signin-form');
    const registerForm = document.getElementById('register-form');
    if (!signinForm && !registerForm) return;

    const signedInView = document.getElementById('auth-signed-in-view');
    const formsView = document.getElementById('auth-forms-view');
    const tabBtns = Array.from(document.querySelectorAll('.auth-tab-btn'));
    const autofillBtn = document.getElementById('autofill-signin-btn');
    const signOutBtn = document.getElementById('auth-signout-btn');

    function renderAuthState() {
      const user = getStoredUser();
      if (user && signedInView && formsView) {
        signedInView.hidden = false;
        formsView.hidden = true;
        document.getElementById('signed-in-name').textContent = user.name;
        document.getElementById('signed-in-id').textContent = user.memberId;
        document.getElementById('signed-in-email').textContent = user.email;
        document.getElementById('signed-in-mobile').textContent = user.mobile;
        document.getElementById('signed-in-city').textContent = user.city || 'Arena District';
      } else if (signedInView && formsView) {
        signedInView.hidden = true;
        formsView.hidden = false;
      }
    }

    // Tab Switcher
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.authTab;
        tabBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        if (signinForm) signinForm.hidden = mode !== 'signin';
        if (registerForm) registerForm.hidden = mode !== 'register';
      });
    });

    // Show/Hide Password Buttons
    document.querySelectorAll('.password-toggle-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.target);
        if (!input) return;
        const isPwd = input.type === 'password';
        input.type = isPwd ? 'text' : 'password';
        btn.textContent = isPwd ? 'HIDE' : 'SHOW';
      });
    });

    // 1-Click Autofill Demo Credentials
    if (autofillBtn) {
      autofillBtn.addEventListener('click', () => {
        const emailEl = document.getElementById('signin-email');
        const pwdEl = document.getElementById('signin-password');
        if (emailEl) emailEl.value = 'alex.mercer@arenax.demo';
        if (pwdEl) pwdEl.value = 'arenax2026';
      });
    }

    // Sign In Submit
    if (signinForm) {
      signinForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = (document.getElementById('signin-email')?.value || '').trim();
        const pwd = (document.getElementById('signin-password')?.value || '').trim();
        const remember = Boolean(document.getElementById('signin-remember')?.checked);
        const errBox = document.getElementById('signin-error');
        const okBox = document.getElementById('signin-success');

        if (errBox) errBox.hidden = true;
        if (!email || !email.includes('@') || pwd.length < 4) {
          if (errBox) {
            errBox.textContent = 'Please enter a valid email address and password (min 4 characters), or click AUTOFILL DEMO.';
            errBox.hidden = false;
          }
          return;
        }

        const derivedName = email
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());

        const user = {
          name: derivedName || 'Alex Mercer',
          email,
          mobile: '+1 (555) 234-8910',
          city: 'New York',
          memberId: `AX-MBR-${Math.floor(1000 + Math.random() * 9000)}`
        };

        saveUser(user, remember);
        if (okBox) okBox.hidden = false;
        setTimeout(() => {
          window.location.href = 'index.html#booking';
        }, 700);
      });
    }

    // Create Demo Pass Submit
    if (registerForm) {
      registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = (document.getElementById('reg-name')?.value || '').trim();
        const email = (document.getElementById('reg-email')?.value || '').trim();
        const mobile = (document.getElementById('reg-mobile')?.value || '').trim();
        const city = (document.getElementById('reg-city')?.value || '').trim() || 'New York';
        const pwd = (document.getElementById('reg-password')?.value || '').trim();
        const errBox = document.getElementById('register-error');
        const okBox = document.getElementById('register-success');

        if (errBox) errBox.hidden = true;
        if (!name || !email.includes('@') || mobile.length < 7 || pwd.length < 4) {
          if (errBox) {
            errBox.textContent = 'Please enter your full name, valid email, mobile number, and demo password (min 4 chars).';
            errBox.hidden = false;
          }
          return;
        }

        const user = {
          name,
          email,
          mobile,
          city,
          memberId: `AX-MBR-${Math.floor(1000 + Math.random() * 9000)}`
        };

        saveUser(user, true);
        if (okBox) okBox.hidden = false;
        setTimeout(() => {
          window.location.href = 'index.html#booking';
        }, 700);
      });
    }

    if (signOutBtn) {
      signOutBtn.addEventListener('click', () => {
        clearUser();
        renderAuthState();
      });
    }

    renderAuthState();
  }

  document.addEventListener('DOMContentLoaded', () => {
    syncIndexNavbar();
    initSignInPage();
  });
})();

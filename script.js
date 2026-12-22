/* ==========================================================================
   Reusable Authentication Template — Supabase Auth + Liquid Ripple Physics
   Pure ES6+ Vanilla JS | GitHub Pages Ready | Zero Plain-Text Passwords
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     Config & Supabase Initialization
     ------------------------------------------------------------------------ */
  const cfg = window.APP_CONFIG || {};
  const APP_NAME = (cfg.APP_NAME || 'MyApp').trim();
  const SUPABASE_URL = (cfg.SUPABASE_URL || '').trim();
  const SUPABASE_ANON_KEY = (cfg.SUPABASE_ANON_KEY || '').trim();
  const REDIRECT_URL =
    (cfg.AUTH_REDIRECT_URL || '').trim() ||
    `${window.location.origin}${window.location.pathname}`;

  const isConfigured =
    Boolean(SUPABASE_URL && SUPABASE_ANON_KEY) &&
    !SUPABASE_URL.includes('YOUR_SUPABASE_PROJECT_URL') &&
    !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY') &&
    Boolean(window.supabase && typeof window.supabase.createClient === 'function');

  const supabaseClient = isConfigured
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

  const STORAGE_KEY_REMEMBER = 'auth_template_remember_email';
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     State
     ------------------------------------------------------------------------ */
  const state = {
    currentView: 'login',
    resetEmail: '',
    resendCooldown: 0,
    resendTimerId: null,
    authCooldownUntil: {},
    authCooldownTimerId: null,
  };

  /* ------------------------------------------------------------------------
     DOM References
     ------------------------------------------------------------------------ */
  const brandNameEl = document.getElementById('brand-name');
  const mainCardBg = document.querySelector('#main-glass-card > .glass-card-bg');
  const views = new Map(
    Array.from(document.querySelectorAll('.card-view')).map((el) => [el.dataset.view, el])
  );
  const toastContainer = document.getElementById('toast-container');

  // Navigation
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');

  // Login
  const loginForm = document.getElementById('login-form');
  const loginEmail = document.getElementById('login-email');
  const loginPassword = document.getElementById('login-password');
  const loginRemember = document.getElementById('login-remember');
  const loginFeedback = document.getElementById('login-feedback');
  const loginSubmitBtn = document.getElementById('btn-login-submit');

  // Sign Up
  const signupForm = document.getElementById('signup-form');
  const signupName = document.getElementById('signup-name');
  const signupEmail = document.getElementById('signup-email');
  const signupPassword = document.getElementById('signup-password');
  const signupStrengthMeter = document.getElementById('signup-strength-meter');
  const signupStrengthLabel = document.getElementById('signup-strength-label');
  const signupFeedback = document.getElementById('signup-feedback');
  const signupSubmitBtn = document.getElementById('btn-signup-submit');

  // Forgot Password
  const forgotStep1Form = document.getElementById('forgot-step1-form');
  const forgotEmail = document.getElementById('forgot-email');
  const forgotFeedback = document.getElementById('forgot-feedback');
  const sendResetBtn = document.getElementById('btn-send-reset');
  const resetSentEmail = document.getElementById('reset-sent-email');
  const resendResetBtn = document.getElementById('btn-resend-reset');
  const resendTimerSpan = document.getElementById('resend-timer');

  // Set New Password (recovery)
  const forgotStep3Form = document.getElementById('forgot-step3-form');
  const newPassword = document.getElementById('new-password');
  const confirmPassword = document.getElementById('confirm-password');
  const strengthMeter = document.getElementById('strength-meter');
  const strengthLabel = document.getElementById('strength-label');
  const reset3Feedback = document.getElementById('reset3-feedback');
  const updatePasswordBtn = document.getElementById('btn-update-password');

  // Dashboard
  const userAvatar = document.getElementById('user-avatar');
  const dashboardGreeting = document.getElementById('dashboard-greeting');
  const dashboardEmail = document.getElementById('dashboard-email');
  const dashboardProvider = document.getElementById('dashboard-provider');
  const dashboardVerified = document.getElementById('dashboard-verified');
  const signOutBtn = document.getElementById('btn-sign-out');

  // SVG displacement filters (applied STRICTLY to glass backgrounds, never text!)
  const inputDispMap = document.getElementById('ripple-displacement');
  const inputTurbulence = document.getElementById('ripple-turbulence');
  const cardDispMap = document.getElementById('card-ripple-displacement');
  const cardTurbulence = document.getElementById('card-ripple-turbulence');

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function readRememberedEmail() {
    try { return localStorage.getItem(STORAGE_KEY_REMEMBER) || ''; } catch (_) { return ''; }
  }

  function saveRememberedEmail(email) {
    try {
      if (email) localStorage.setItem(STORAGE_KEY_REMEMBER, email);
      else localStorage.removeItem(STORAGE_KEY_REMEMBER);
    } catch (_) { /* ignore */ }
  }

  function showToast(title, message, type = 'sage', duration = 3800) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.dataset.type = type;

    const dot = document.createElement('span');
    dot.className = 'toast-dot';
    dot.setAttribute('aria-hidden', 'true');

    const body = document.createElement('div');
    const titleEl = document.createElement('strong');
    titleEl.className = 'toast-title';
    titleEl.textContent = title;
    const msgEl = document.createElement('span');
    msgEl.className = 'toast-msg';
    msgEl.textContent = message;

    body.append(titleEl, msgEl);
    toast.append(dot, body);
    toastContainer.appendChild(toast);

    window.setTimeout(() => {
      toast.classList.add('is-leaving');
      toast.addEventListener('animationend', () => toast.remove(), { once: true });
      window.setTimeout(() => toast.remove(), 350);
    }, duration);
  }

  function setFeedback(el, message, tone = 'success') {
    if (!el) return;
    if (!message) {
      el.hidden = true;
      el.textContent = '';
      return;
    }
    el.className = 'inline-feedback';
    if (tone === 'error') el.classList.add('is-error');
    if (tone === 'info') el.classList.add('is-info');
    el.textContent = message;
    el.hidden = false;
  }

  function setFieldError(inputEl, errorId, message) {
    const errEl = document.getElementById(errorId);
    const box = inputEl ? inputEl.closest('.input-box') : null;
    if (errEl) {
      errEl.textContent = message;
      errEl.classList.toggle('is-visible', Boolean(message));
    }
    if (inputEl) inputEl.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (box) {
      box.classList.toggle('is-invalid', Boolean(message));
      if (message) box.classList.remove('is-valid');
    }
  }

  function setFieldValid(inputEl, errorId) {
    setFieldError(inputEl, errorId, '');
    const box = inputEl ? inputEl.closest('.input-box') : null;
    if (box && inputEl.value.trim()) box.classList.add('is-valid');
  }

  function setButtonLoading(button, isLoading, loadingText, defaultText) {
    const label = button.querySelector('.btn-label');
    button.classList.toggle('is-loading', isLoading);
    const cooldownUntil = state.authCooldownUntil[button.id] || 0;
    button.disabled = isLoading || cooldownUntil > Date.now();
    if (label && loadingText && defaultText) {
      label.textContent = isLoading ? loadingText : defaultText;
    }
  }

  function getAuthRetrySeconds(error) {
    if (!error) return 0;
    const msg = String(error.message || '').toLowerCase();
    const retryValue =
      error.retry_after ??
      error.retryAfter ??
      (error.headers && (error.headers.get ? error.headers.get('retry-after') : error.headers['retry-after']));

    if (retryValue) {
      const parsed = Number(retryValue);
      if (Number.isFinite(parsed) && parsed > 0) return Math.ceil(parsed);
    }

    const secondsMatch = msg.match(/(?:after\s+|in\s+)(\d+)\s*(?:second|s\b)/);
    if (secondsMatch) return Math.min(Number(secondsMatch[1]), 3600);

    const status = Number(error.status || error.statusCode || 0);
    if (status === 429 || msg.includes('rate limit') || msg.includes('too many') ||
        msg.includes('security purposes')) return 60;

    return 0;
  }

  function startAuthCooldown(button, defaultText, seconds) {
    if (!button || !seconds) return;
    state.authCooldownUntil[button.id] = Date.now() + Math.max(1, Math.ceil(seconds)) * 1000;

    if (state.authCooldownTimerId) clearInterval(state.authCooldownTimerId);

    const update = () => {
      let active = false;
      Object.keys(state.authCooldownUntil).forEach((buttonId) => {
        const buttonEl = document.getElementById(buttonId);
        const remaining = Math.ceil((state.authCooldownUntil[buttonId] - Date.now()) / 1000);
        if (remaining <= 0) {
          delete state.authCooldownUntil[buttonId];
          if (buttonEl) {
            buttonEl.disabled = false;
            const label = buttonEl.querySelector('.btn-label');
            if (label) label.textContent =
              buttonId === 'btn-signup-submit' ? 'Create Account' : (defaultText || 'Sign In');
          }
          return;
        }
        active = true;
        if (buttonEl) {
          buttonEl.disabled = true;
          const label = buttonEl.querySelector('.btn-label');
          if (label) label.textContent = `Try again in ${remaining}s`;
        }
      });
      if (!active) {
        clearInterval(state.authCooldownTimerId);
        state.authCooldownTimerId = null;
      }
    };

    update();
    state.authCooldownTimerId = window.setInterval(update, 1000);
  }

  function friendlyAuthError(error) {
    if (!error) return 'Something went wrong. Please try again.';
    const msg = (error.message || '').toLowerCase();
    const retrySeconds = getAuthRetrySeconds(error);
    if (msg.includes('invalid login credentials')) return 'Incorrect email or password. Please try again.';
    if (msg.includes('email not confirmed')) return 'Please verify your email address from your inbox first.';
    if (msg.includes('user already registered')) return 'An account with this email already exists. Try signing in.';
    if (Number(error.status || error.statusCode || 0) === 429 ||
        msg.includes('rate limit') || msg.includes('too many') || msg.includes('security purposes')) {
      return retrySeconds
        ? `Too many attempts. Please wait ${retrySeconds} seconds before trying again.`
        : 'Too many attempts. Please wait a moment and try again.';
    }
    if (msg.includes('password should be at least')) return 'Password must be at least 6 characters long.';
    if (msg.includes('provider is not enabled') || msg.includes('unsupported provider')) {
      return 'This sign-in provider is not enabled yet. Turn it on in Supabase Dashboard → Authentication → Providers.';
    }
    if (msg.includes('failed to fetch') || msg.includes('network')) return 'Network error. Check your connection and Supabase URL.';
    return error.message || 'Unable to complete request. Please try again.';
  }

  function ensureSupabaseConfigured(feedbackEl) {
    if (supabaseClient) return true;
    const msg = !window.supabase
      ? 'Supabase client failed to load. Check your internet connection.'
      : 'Supabase is not configured yet. Add your SUPABASE_URL and SUPABASE_ANON_KEY in config.js (see SETUP_BACKEND.md).';
    setFeedback(feedbackEl, msg, 'info');
    showToast('Setup Required', 'Paste your Supabase credentials into config.js to enable live auth.', 'amber', 4800);
    return false;
  }

  /* ------------------------------------------------------------------------
     Liquid Water Ripple & Wobble Physics (Background Layers Only -> HD Text!)
     ------------------------------------------------------------------------ */
  const dispRafs = new WeakMap();
  const wobbleTimers = new WeakMap();

  function pulseDisplacement(dispMap, turbEl, peakScale, durationMs = 620) {
    if (!dispMap || prefersReducedMotion()) return;
    const prev = dispRafs.get(dispMap);
    if (prev) cancelAnimationFrame(prev);
    if (turbEl) turbEl.setAttribute('seed', String(Math.floor(Math.random() * 90) + 1));

    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / durationMs, 1);
      const envelope = Math.pow(1 - progress, 1.9);
      const wave = Math.abs(Math.sin(progress * Math.PI * 2.4));
      const scale = peakScale * envelope * (0.42 + 0.58 * wave);
      dispMap.setAttribute('scale', progress < 1 ? scale.toFixed(2) : '0');

      if (progress < 1) dispRafs.set(dispMap, requestAnimationFrame(tick));
      else dispRafs.delete(dispMap);
    };
    dispRafs.set(dispMap, requestAnimationFrame(tick));
  }

  function spawnRipple(bgLayer, clientX, clientY) {
    if (!bgLayer) return;
    const layer = bgLayer.querySelector('.ripple-layer');
    if (!layer) return;

    const rect = bgLayer.getBoundingClientRect();
    const x = typeof clientX === 'number' ? clientX - rect.left : rect.width / 2;
    const y = typeof clientY === 'number' ? clientY - rect.top : rect.height / 2;
    const diameter = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y)) * 2.15;

    const ripple = document.createElement('span');
    ripple.className = 'water-ripple';
    ripple.style.width = `${diameter}px`;
    ripple.style.height = `${diameter}px`;
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    layer.appendChild(ripple);

    window.setTimeout(() => ripple.remove(), 740);
  }

  function triggerWaterEffect(bgLayer, isCard, clientX, clientY) {
    if (!bgLayer) return;
    spawnRipple(bgLayer, clientX, clientY);
    if (prefersReducedMotion()) return;

    const prevTimer = wobbleTimers.get(bgLayer);
    if (prevTimer) window.clearTimeout(prevTimer);

    bgLayer.classList.remove('is-wobbling');
    void bgLayer.offsetWidth;
    bgLayer.classList.add('is-wobbling');

    if (isCard) pulseDisplacement(cardDispMap, cardTurbulence, 3.8, 650);
    else pulseDisplacement(inputDispMap, inputTurbulence, 4.8, 600);

    wobbleTimers.set(
      bgLayer,
      window.setTimeout(() => {
        bgLayer.classList.remove('is-wobbling');
        wobbleTimers.delete(bgLayer);
      }, isCard ? 680 : 640)
    );
  }

  function bindWaterPhysics() {
    const lastTapMap = new WeakMap();

    document.addEventListener(
      'pointerdown',
      (e) => {
        const inputBox = e.target.closest('.input-box');
        if (inputBox) {
          const bg = inputBox.querySelector(':scope > .input-bg');
          lastTapMap.set(inputBox, performance.now());
          triggerWaterEffect(bg, false, e.clientX, e.clientY);
          return;
        }
        const card = e.target.closest('#main-glass-card');
        if (card) {
          const bg = card.querySelector(':scope > .glass-card-bg');
          if (!e.target.closest('button, a')) {
            triggerWaterEffect(bg, true, e.clientX, e.clientY);
          } else {
            spawnRipple(bg, e.clientX, e.clientY);
          }
        }
      },
      { passive: true }
    );

    document.addEventListener(
      'focusin',
      (e) => {
        const inputBox = e.target.closest('.input-box');
        if (!inputBox) return;
        const lastTap = lastTapMap.get(inputBox) || 0;
        if (performance.now() - lastTap < 300) return;
        triggerWaterEffect(inputBox.querySelector(':scope > .input-bg'), false);
      },
      true
    );
  }

  /* ------------------------------------------------------------------------
     View Switching & Dashboard Hydration
     ------------------------------------------------------------------------ */
  function switchView(targetName, { direction = 'forward', focusSelector = null } = {}) {
    const nextView = views.get(targetName);
    if (!nextView) return;

    const currentEl = views.get(state.currentView);
    if (currentEl && currentEl !== nextView) {
      currentEl.classList.remove('is-active', 'enter-back');
      currentEl.setAttribute('aria-hidden', 'true');
    }

    nextView.classList.toggle('enter-back', direction === 'back');
    nextView.classList.add('is-active');
    nextView.setAttribute('aria-hidden', 'false');
    state.currentView = targetName;

    spawnRipple(mainCardBg);

    if (focusSelector) {
      window.setTimeout(() => {
        const el = nextView.querySelector(focusSelector);
        if (el) el.focus({ preventScroll: true });
      }, 180);
    }
  }

  function showDashboard(user) {
    const meta = user.user_metadata || {};
    const fullName = (meta.full_name || meta.name || '').trim();
    const displayName = fullName || (user.email ? user.email.split('@')[0] : 'User');
    const provider = (user.app_metadata && user.app_metadata.provider) || 'email';

    userAvatar.textContent = displayName.charAt(0).toUpperCase();
    dashboardGreeting.textContent = `Welcome, ${displayName}`;
    dashboardEmail.textContent = user.email || '';
    dashboardProvider.textContent = provider;
    dashboardVerified.textContent = user.email_confirmed_at ? 'Verified' : 'Pending';

    switchView('dashboard', { direction: 'forward' });
  }

  /* ------------------------------------------------------------------------
     Password Strength & Visibility Toggles
     ------------------------------------------------------------------------ */
  function evaluatePassword(pw) {
    if (!pw) return { score: 0, label: 'Enter password' };
    let score = 0;
    if (pw.length >= 8) score += 1;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
    if (/\d/.test(pw)) score += 1;
    if (/[^A-Za-z0-9]/.test(pw)) score += 1;
    const clamped = Math.max(1, score);
    const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
    return { score: clamped, label: labels[clamped] };
  }

  function updateResetPasswordState() {
    const pw = newPassword.value;
    const cpw = confirmPassword.value;
    const { score, label } = evaluatePassword(pw);

    strengthMeter.dataset.strength = String(score);
    strengthLabel.textContent = label;

    if (cpw.length > 0 && pw !== cpw) {
      setFieldError(confirmPassword, 'confirm-password-error', 'Passwords do not match.');
    } else if (cpw.length > 0 && pw === cpw) {
      setFieldValid(confirmPassword, 'confirm-password-error');
    } else {
      setFieldError(confirmPassword, 'confirm-password-error', '');
    }

    updatePasswordBtn.disabled = !(pw.length >= 8 && pw === cpw);
  }

  function bindPasswordToggles() {
    document.querySelectorAll('.toggle-password').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.target);
        if (!input) return;
        const showing = input.type === 'text';
        input.type = showing ? 'password' : 'text';
        btn.setAttribute('aria-pressed', String(!showing));
        btn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
        input.focus({ preventScroll: true });
      });
    });
  }

  /* ------------------------------------------------------------------------
     Resend Reset Email Cooldown
     ------------------------------------------------------------------------ */
  function startResendCooldown(seconds = 30) {
    if (state.resendTimerId) clearInterval(state.resendTimerId);
    state.resendCooldown = seconds;
    resendResetBtn.disabled = true;
    resendTimerSpan.textContent = `(${seconds}s)`;

    state.resendTimerId = window.setInterval(() => {
      state.resendCooldown -= 1;
      if (state.resendCooldown <= 0) {
        clearInterval(state.resendTimerId);
        state.resendTimerId = null;
        resendResetBtn.disabled = false;
        resendTimerSpan.textContent = '';
      } else {
        resendTimerSpan.textContent = `(${state.resendCooldown}s)`;
      }
    }, 1000);
  }

  /* ------------------------------------------------------------------------
     Supabase Auth Form Handlers
     ------------------------------------------------------------------------ */
  function bindForms() {
    // 1. Sign In
    loginEmail.addEventListener('input', () => {
      if (EMAIL_REGEX.test(loginEmail.value.trim())) setFieldValid(loginEmail, 'login-email-error');
      setFeedback(loginFeedback, '');
    });

    loginPassword.addEventListener('input', () => {
      if (loginPassword.value.length > 0) setFieldValid(loginPassword, 'login-password-error');
      setFeedback(loginFeedback, '');
    });

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      setFeedback(loginFeedback, '');
      if ((state.authCooldownUntil[loginSubmitBtn.id] || 0) > Date.now()) {
        const seconds = Math.ceil((state.authCooldownUntil[loginSubmitBtn.id] - Date.now()) / 1000);
        setFeedback(loginFeedback, `Please wait ${seconds} seconds before trying again.`, 'error');
        return;
      }

      const email = loginEmail.value.trim();
      const password = loginPassword.value;
      let valid = true;

      if (!email || !EMAIL_REGEX.test(email)) {
        setFieldError(loginEmail, 'login-email-error', 'Please enter a valid email address.');
        valid = false;
      } else {
        setFieldValid(loginEmail, 'login-email-error');
      }

      if (!password) {
        setFieldError(loginPassword, 'login-password-error', 'Please enter your password.');
        valid = false;
      } else {
        setFieldValid(loginPassword, 'login-password-error');
      }

      if (!valid) return;
      saveRememberedEmail(loginRemember.checked ? email : '');

      if (!ensureSupabaseConfigured(loginFeedback)) return;

      setButtonLoading(loginSubmitBtn, true, 'Signing in...', 'Sign In');
      try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
        if (error) {
          setFeedback(loginFeedback, friendlyAuthError(error), 'error');
          const retrySeconds = getAuthRetrySeconds(error);
          if (retrySeconds) startAuthCooldown(loginSubmitBtn, 'Sign In', retrySeconds);
          return;
        }
        if (data.user) {
          loginPassword.value = '';
          showToast('Signed In', 'Welcome back!', 'sage');
          showDashboard(data.user);
        }
      } catch (err) {
        setFeedback(loginFeedback, friendlyAuthError(err), 'error');
        const retrySeconds = getAuthRetrySeconds(err);
        if (retrySeconds) startAuthCooldown(loginSubmitBtn, 'Sign In', retrySeconds);
      } finally {
        setButtonLoading(loginSubmitBtn, false, 'Signing in...', 'Sign In');
      }
    });

    // 2. Sign Up / Create Account
    signupPassword.addEventListener('input', () => {
      const { score, label } = evaluatePassword(signupPassword.value);
      signupStrengthMeter.dataset.strength = String(score);
      signupStrengthLabel.textContent = label;
      if (signupPassword.value.length >= 8) setFieldValid(signupPassword, 'signup-password-error');
      setFeedback(signupFeedback, '');
    });

    signupName.addEventListener('input', () => {
      if (signupName.value.trim().length >= 2) setFieldValid(signupName, 'signup-name-error');
    });

    signupEmail.addEventListener('input', () => {
      if (EMAIL_REGEX.test(signupEmail.value.trim())) setFieldValid(signupEmail, 'signup-email-error');
    });

    signupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      setFeedback(signupFeedback, '');
      if ((state.authCooldownUntil[signupSubmitBtn.id] || 0) > Date.now()) {
        const seconds = Math.ceil((state.authCooldownUntil[signupSubmitBtn.id] - Date.now()) / 1000);
        setFeedback(signupFeedback, `Please wait ${seconds} seconds before trying again.`, 'error');
        return;
      }

      const fullName = signupName.value.trim();
      const email = signupEmail.value.trim();
      const password = signupPassword.value;
      let valid = true;

      if (fullName.length < 2) {
        setFieldError(signupName, 'signup-name-error', 'Please enter your full name.');
        valid = false;
      }
      if (!EMAIL_REGEX.test(email)) {
        setFieldError(signupEmail, 'signup-email-error', 'Please enter a valid email address.');
        valid = false;
      }
      if (password.length < 8) {
        setFieldError(signupPassword, 'signup-password-error', 'Password must be at least 8 characters.');
        valid = false;
      }
      if (!valid) return;

      if (!ensureSupabaseConfigured(signupFeedback)) return;

      setButtonLoading(signupSubmitBtn, true, 'Creating account...', 'Create Account');
      try {
        const { data, error } = await supabaseClient.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: REDIRECT_URL,
          },
        });
        if (error) {
          setFeedback(signupFeedback, friendlyAuthError(error), 'error');
          const retrySeconds = getAuthRetrySeconds(error);
          if (retrySeconds) startAuthCooldown(signupSubmitBtn, 'Create Account', retrySeconds);
          return;
        }

        if (data.session && data.user) {
          signupForm.reset();
          signupStrengthMeter.dataset.strength = '0';
          signupStrengthLabel.textContent = 'Enter password';
          showToast('Account Created', `Welcome, ${fullName}!`, 'sage');
          showDashboard(data.user);
        } else {
          setFeedback(
            signupFeedback,
            'Account created! Please check your email inbox to confirm your address before signing in.',
            'success'
          );
          showToast('Confirm Your Email', 'Check your inbox to activate your account.', 'amber', 4800);
        }
      } catch (err) {
        setFeedback(signupFeedback, friendlyAuthError(err), 'error');
        const retrySeconds = getAuthRetrySeconds(err);
        if (retrySeconds) startAuthCooldown(signupSubmitBtn, 'Create Account', retrySeconds);
      } finally {
        setButtonLoading(signupSubmitBtn, false, 'Creating account...', 'Create Account');
      }
    });

    // 3. Forgot Password — Send Reset Email
    forgotEmail.addEventListener('input', () => {
      if (EMAIL_REGEX.test(forgotEmail.value.trim())) setFieldValid(forgotEmail, 'forgot-email-error');
      setFeedback(forgotFeedback, '');
    });

    async function sendResetLink(email, button) {
      setButtonLoading(button, true, 'Sending link...', 'Send Reset Link');
      try {
        const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
          redirectTo: REDIRECT_URL,
        });
        if (error) {
          setFeedback(forgotFeedback, friendlyAuthError(error), 'error');
          showToast('Reset Failed', friendlyAuthError(error), 'error');
          const retrySeconds = getAuthRetrySeconds(error);
          if (retrySeconds) startAuthCooldown(sendResetBtn, 'Send Reset Link', retrySeconds);
          return false;
        }
        state.resetEmail = email;
        resetSentEmail.textContent = email;
        startResendCooldown(30);
        switchView('forgot-sent', { direction: 'forward' });
        showToast('Reset Link Sent', 'Check your email inbox to set a new password.', 'sage', 4600);
        return true;
      } catch (err) {
        setFeedback(forgotFeedback, friendlyAuthError(err), 'error');
        const retrySeconds = getAuthRetrySeconds(err);
        if (retrySeconds) startAuthCooldown(button, 'Send Reset Link', retrySeconds);
        return false;
      } finally {
        setButtonLoading(button, false, 'Sending link...', 'Send Reset Link');
      }
    }

    forgotStep1Form.addEventListener('submit', async (e) => {
      e.preventDefault();
      setFeedback(forgotFeedback, '');
      if ((state.authCooldownUntil[sendResetBtn.id] || 0) > Date.now()) {
        const seconds = Math.ceil((state.authCooldownUntil[sendResetBtn.id] - Date.now()) / 1000);
        setFeedback(forgotFeedback, `Please wait ${seconds} seconds before trying again.`, 'error');
        return;
      }

      const email = forgotEmail.value.trim();
      if (!email || !EMAIL_REGEX.test(email)) {
        setFieldError(forgotEmail, 'forgot-email-error', 'Please enter a valid email address.');
        return;
      }
      setFieldValid(forgotEmail, 'forgot-email-error');

      if (!ensureSupabaseConfigured(forgotFeedback)) return;
      await sendResetLink(email, sendResetBtn);
    });

    resendResetBtn.addEventListener('click', async () => {
      if (!state.resetEmail || !supabaseClient) return;
      await sendResetLink(state.resetEmail, sendResetBtn);
    });

    // 4. Create New Password (after clicking Supabase email recovery link)
    newPassword.addEventListener('input', updateResetPasswordState);
    confirmPassword.addEventListener('input', updateResetPasswordState);

    forgotStep3Form.addEventListener('submit', async (e) => {
      e.preventDefault();
      setFeedback(reset3Feedback, '');

      const pw = newPassword.value;
      if (pw.length < 8 || pw !== confirmPassword.value) return;
      if (!ensureSupabaseConfigured(reset3Feedback)) return;

      setButtonLoading(updatePasswordBtn, true, 'Updating password...', 'Update Password');
      try {
        const { error } = await supabaseClient.auth.updateUser({ password: pw });
        if (error) {
          setFeedback(reset3Feedback, friendlyAuthError(error), 'error');
          return;
        }
        newPassword.value = '';
        confirmPassword.value = '';
        updateResetPasswordState();
        switchView('reset-success', { direction: 'forward', focusSelector: '#btn-success-signin' });
        showToast('Password Updated', 'Your new password is active.', 'sage');
      } catch (err) {
        setFeedback(reset3Feedback, friendlyAuthError(err), 'error');
      } finally {
        setButtonLoading(updatePasswordBtn, false, 'Updating password...', 'Update Password');
      }
    });

    // 5. Sign Out
    signOutBtn.addEventListener('click', async () => {
      if (!supabaseClient) return;
      setButtonLoading(signOutBtn, true, 'Signing out...', 'Sign Out');
      try {
        const { error } = await supabaseClient.auth.signOut();
        if (error) {
          showToast('Sign Out Error', friendlyAuthError(error), 'error');
          return;
        }
        setFeedback(loginFeedback, 'You have been signed out safely.', 'info');
        switchView('login', { direction: 'back', focusSelector: '#login-email' });
        showToast('Signed Out', 'See you next time.', 'amber');
      } finally {
        setButtonLoading(signOutBtn, false, 'Signing out...', 'Sign Out');
      }
    });
  }

  /* ------------------------------------------------------------------------
     Navigation & Social OAuth Buttons
     ------------------------------------------------------------------------ */
  function closeMobileMenu() {
    navMenu.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  function bindNavigation() {
    document.getElementById('btn-forgot').addEventListener('click', () => {
      if (loginEmail.value.trim() && EMAIL_REGEX.test(loginEmail.value.trim())) {
        forgotEmail.value = loginEmail.value.trim();
        setFieldValid(forgotEmail, 'forgot-email-error');
      }
      setFeedback(forgotFeedback, '');
      switchView('forgot-1', { direction: 'forward', focusSelector: '#forgot-email' });
    });

    document.querySelectorAll('.btn-back-login').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchView('login', { direction: 'back', focusSelector: '#login-email' });
      });
    });

    document.getElementById('btn-sent-back').addEventListener('click', () => {
      switchView('login', { direction: 'back', focusSelector: '#login-email' });
    });

    document.getElementById('btn-success-signin').addEventListener('click', () => {
      switchView('login', { direction: 'back', focusSelector: '#login-email' });
    });

    const openSignup = () => {
      closeMobileMenu();
      setFeedback(signupFeedback, '');
      switchView('signup', { direction: 'forward', focusSelector: '#signup-name' });
    };
    document.getElementById('btn-to-signup').addEventListener('click', openSignup);
    document.getElementById('nav-signup-btn').addEventListener('click', openSignup);

    document.getElementById('brand-link').addEventListener('click', (e) => {
      e.preventDefault();
      closeMobileMenu();
      if (state.currentView !== 'dashboard') {
        switchView('login', { direction: 'back', focusSelector: '#login-email' });
      }
    });

    document.querySelectorAll('[data-nav-info]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        closeMobileMenu();
        const section = link.dataset.navInfo;
        const notes = {
          Home: `Welcome to ${APP_NAME}.`,
          About: 'Reusable authentication template built with Supabase Auth.',
          Support: 'Need help signing in? Use Forgot Password? to reset your password.',
        };
        showToast(section, notes[section] || section, 'amber', 3200);
      });
    });

    navToggle.addEventListener('click', () => {
      const open = navMenu.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });

    document.addEventListener('click', (e) => {
      if (navMenu.classList.contains('is-open') && !e.target.closest('.navbar')) closeMobileMenu();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('is-open')) closeMobileMenu();
    });

    // Social OAuth Buttons (Google & Apple — temporarily no-op until enabled in Supabase)
    document.querySelectorAll('.social-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        // Intentionally leave as-is with no action, toast, or error.
        // Once Google/Apple are enabled in Supabase Auth -> Providers,
        // call supabaseClient.auth.signInWithOAuth({ provider, options }) here.
      });
    });
  }

  /* ------------------------------------------------------------------------
     Session & Recovery Bootstrap
     ------------------------------------------------------------------------ */
  async function initAuthSession() {
    if (!supabaseClient) return;

    supabaseClient.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        switchView('forgot-3', { direction: 'forward', focusSelector: '#new-password' });
        showToast('Recovery Ready', 'Enter your new password below.', 'sage');
      } else if (event === 'SIGNED_IN' && session && session.user) {
        if (state.currentView !== 'forgot-3' && state.currentView !== 'reset-success') {
          showDashboard(session.user);
        }
      }
    });

    try {
      const { data } = await supabaseClient.auth.getSession();
      const isRecoveryHash = window.location.hash.includes('type=recovery');
      if (isRecoveryHash) {
        switchView('forgot-3', { direction: 'forward', focusSelector: '#new-password' });
      } else if (data && data.session && data.session.user) {
        showDashboard(data.session.user);
      }
    } catch (_) {
      // Ignore initial check failure gracefully
    }
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  function init() {
    if (brandNameEl && APP_NAME) {
      brandNameEl.textContent = APP_NAME;
    }

    const remembered = readRememberedEmail();
    if (remembered) {
      loginEmail.value = remembered;
      loginRemember.checked = true;
    }

    bindWaterPhysics();
    bindPasswordToggles();
    bindForms();
    bindNavigation();
    initAuthSession();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

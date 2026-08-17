/**
 * 🧱 NSR BRICK ENTERPRISE - MAIN APPLICATION CONTROLLER
 */class AppEngine {
  constructor() {
    this.currentRole = 'customer'; // Default unauthenticated role
    this.currentView = 'public-landing';
    this.isLoggedIn = false;
    this.currentUser = null;
  }

  init() {
    console.log("🚀 Initializing NSR Brick Enterprise Master Engine with Strict RBAC...");
    
    this.bindNavigation();
    this.bindRoleSwitcher();
    this.bindModals();
    this.initializeModules();

    // Listen for Firebase Auth state changes
    if (window.NSR_CONFIG?.auth) {
      window.NSR_CONFIG.auth.onAuthStateChanged(async (user) => {
        if (user) {
          console.log("🔥 Firebase Auth state active for:", user.email, "UID:", user.uid);
          const isSuperadmin = user.email && user.email.toLowerCase() === 'syamratnam123@gmail.com';
          let trustedRole = isSuperadmin ? 'superadmin' : 'customer';

          if (window.NSR_CONFIG?.db) {
            try {
              const userDocRef = window.NSR_CONFIG.db.collection('users').doc(user.uid);
              const docSnap = await userDocRef.get();
              if (docSnap.exists) {
                const data = docSnap.data();
                trustedRole = isSuperadmin ? 'superadmin' : (data.role || 'customer');
              } else {
                await userDocRef.set({
                  uid: user.uid,
                  email: user.email,
                  role: trustedRole,
                  status: 'active',
                  displayName: isSuperadmin ? 'Superadmin' : user.email.split('@')[0],
                  createdAt: new Date().toISOString()
                }, { merge: true });
              }
            } catch (e) {
              console.warn("Auth state Firestore sync note:", e.message);
            }
          }

          this.isLoggedIn = true;
          this.currentRole = trustedRole;
          this.currentUser = { email: user.email, uid: user.uid, role: trustedRole };
          this.updateAuthUI();

          // Auto-route Superadmin to Admin ERP if visiting landing page
          if (isSuperadmin && (this.currentView === 'public-landing' || this.currentView === '403')) {
            this.switchView('admin-dashboard');
          }
        } else {
          this.isLoggedIn = false;
          this.currentRole = 'customer';
          this.currentUser = null;
          this.updateAuthUI();
        }
      });
    }

    this.updateAuthUI();
    this.switchView('public-landing');
    window.notifService?.renderBellBadge();
  }

  switchAuthTab(tab) {
    const signInForm = document.getElementById('signInForm');
    const signUpForm = document.getElementById('signUpForm');
    const tabSignInBtn = document.getElementById('tabSignInBtn');
    const tabSignUpBtn = document.getElementById('tabSignUpBtn');
    const modalTitle = document.getElementById('authModalTitle');

    if (tab === 'signup') {
      if (signInForm) signInForm.style.display = 'none';
      if (signUpForm) signUpForm.style.display = 'block';
      if (tabSignInBtn) {
        tabSignInBtn.style.borderBottom = 'none';
        tabSignInBtn.style.color = '#64748b';
        tabSignInBtn.style.fontWeight = 'normal';
      }
      if (tabSignUpBtn) {
        tabSignUpBtn.style.borderBottom = '3px solid var(--primary)';
        tabSignUpBtn.style.color = 'var(--primary)';
        tabSignUpBtn.style.fontWeight = '700';
      }
      if (modalTitle) modalTitle.textContent = '📝 Register New Account';
    } else {
      if (signInForm) signInForm.style.display = 'block';
      if (signUpForm) signUpForm.style.display = 'none';
      if (tabSignInBtn) {
        tabSignInBtn.style.borderBottom = '3px solid var(--primary)';
        tabSignInBtn.style.color = 'var(--primary)';
        tabSignInBtn.style.fontWeight = '700';
      }
      if (tabSignUpBtn) {
        tabSignUpBtn.style.borderBottom = 'none';
        tabSignUpBtn.style.color = '#64748b';
        tabSignUpBtn.style.fontWeight = 'normal';
      }
      if (modalTitle) modalTitle.textContent = '🔐 Sign In to NSR Brick';
    }
  }

  getRoleLabel(role) {
    const labels = {
      'superadmin': '👑 Super Admin',
      'admin': '💼 Plant Manager',
      'production': '🔥 Production Manager',
      'logistics': '🚛 Logistics & Delivery Manager',
      'worker': '👷 Kiln Worker',
      'builder': '🏗️ Building Contractor',
      'customer': '👤 Customer'
    };
    return labels[role] || role || 'User';
  }

  bindNavigation() {
    const navLinks = document.querySelectorAll('[data-view]');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetView = link.getAttribute('data-view');
        this.switchView(targetView);
      });
    });
  }

  bindRoleSwitcher() {
    // Role switcher disabled in strict RBAC production
  }

  bindModals() {
    const closeBtns = document.querySelectorAll('.btn-close-modal');
    closeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const modal = btn.closest('.modal-backdrop');
        if (modal) modal.classList.remove('show');
      });
    });
  }

  switchView(targetViewId) {
    if (!targetViewId) return;

    // RBAC Route Guard Check
    if (window.authGuard) {
      const res = window.authGuard.verifyRouteAccess(targetViewId, this.currentRole, this.isLoggedIn);
      if (!res || !res.allowed) {
        console.warn(`⛔ Access Denied for role '${this.currentRole}' to view '${targetViewId}'`);
        if (res && res.redirect && res.redirect !== targetViewId && res.redirect !== 'public-landing') {
          this.switchView(res.redirect);
        }
        return;
      }
    }

    // Hide all views (.view-section or elements with ID starting with view-)
    const views = document.querySelectorAll('.view-section, [id^="view-"]');
    views.forEach(v => {
      v.style.display = 'none';
      v.classList.remove('active');
    });

    // Find target view element
    let targetEl = document.getElementById(targetViewId);
    if (!targetEl && !targetViewId.startsWith('view-')) {
      targetEl = document.getElementById(`view-${targetViewId}`);
    }

    if (targetEl) {
      targetEl.style.display = 'block';
      targetEl.classList.add('active');
      this.currentView = targetViewId;
      window.scrollTo(0, 0);

      // Trigger module specific re-renders safely
      try {
        if (targetViewId === 'customer-portal') window.orderModule?.renderCustomerOrdersTable();
        if (targetViewId === 'admin-dashboard') (window.adminDashboard?.init ? window.adminDashboard.init() : window.adminDashboard?.render?.());
        if (targetViewId === 'admin-orders') (window.orderModule?.init ? window.orderModule.init() : window.orderModule?.render?.());
        if (targetViewId === 'admin-production') (window.productionModule?.init ? window.productionModule.init() : window.productionModule?.render?.());
        if (targetViewId === 'admin-kiln') (window.kilnModule?.init ? window.kilnModule.init() : window.kilnModule?.render?.());
        if (targetViewId === 'admin-inventory') (window.inventoryModule?.init ? window.inventoryModule.init() : window.inventoryModule?.render?.());
        if (targetViewId === 'admin-transport') (window.transportModule?.init ? window.transportModule.init() : window.transportModule?.render?.());
        if (targetViewId === 'admin-payments') (window.paymentsModule?.init ? window.paymentsModule.init() : window.paymentsModule?.render?.());
        if (targetViewId === 'admin-workers') (window.crmWorkersModule?.init ? window.crmWorkersModule.init() : window.crmWorkersModule?.render?.());
        if (targetViewId === 'admin-reports') (window.reportsModule?.init ? window.reportsModule.init() : window.reportsModule?.render?.());
      } catch (modErr) {
        console.warn("Module init note:", modErr.message);
      }
    } else {
      console.warn(`View element not found for ID: ${targetViewId}`);
      const landingEl = document.getElementById('public-landing') || document.getElementById('view-public-landing');
      if (landingEl) {
        landingEl.style.display = 'block';
        landingEl.classList.add('active');
      }
    }
  }

  initializeModules() {
    window.landingModule?.init();
    window.adminDashboard?.init();
    window.orderModule?.init();
    window.productionModule?.init();
    window.kilnModule?.init();
    window.inventoryModule?.init();
    window.transportModule?.init();
    window.paymentsModule?.init();
    window.crmWorkersModule?.init();
    window.reportsModule?.init();
  }

  updateAuthUI() {
    const roleSwitcher = document.getElementById('headerRoleSwitcher');
    const authBtn = document.getElementById('headerAuthBtn');
    const adminErpNav = document.getElementById('navAdminErpWrapper');

    if (roleSwitcher) roleSwitcher.style.display = 'none';

    // Strictly enforce Admin ERP navigation visibility: ONLY superadmin
    const isSuperadmin = window.authGuard ? window.authGuard.normalizeRole(this.currentRole) === 'superadmin' : false;
    if (adminErpNav) {
      adminErpNav.style.display = (this.isLoggedIn && isSuperadmin) ? 'block' : 'none';
    }

    if (this.isLoggedIn) {
      if (authBtn) {
        authBtn.innerHTML = `🚪 Sign Out (${this.currentUser ? this.currentUser.email : 'User'})`;
        authBtn.className = 'btn btn-secondary btn-sm';
      }
    } else {
      if (authBtn) {
        authBtn.innerHTML = '🔐 Sign In / Register';
        authBtn.className = 'btn btn-outline btn-sm';
      }
    }
  }

  handleHeaderAuthClick() {
    if (this.isLoggedIn) {
      if (window.NSR_CONFIG?.auth) {
        window.NSR_CONFIG.auth.signOut().catch(err => console.warn(err));
      }

      window.auditLogger?.logEvent({
        action: 'LOGOUT',
        userRole: this.currentRole,
        result: 'SUCCESS'
      });

      this.isLoggedIn = false;
      this.currentRole = 'customer';
      this.currentUser = null;

      // Clear sign-in form inputs upon logout
      const emailEl = document.getElementById('authEmail');
      const passEl = document.getElementById('authPassword');
      if (emailEl) emailEl.value = '';
      if (passEl) passEl.value = '';

      this.updateAuthUI();
      window.notifService?.showToast('Signed out successfully', 'info');
      this.switchView('public-landing');
    } else {
      document.getElementById('authModal')?.classList.add('show');
    }
  }

  togglePasswordVisibility(inputId, btnId) {
    const input = document.getElementById(inputId);
    const btn = document.getElementById(btnId);
    if (!input) return;
    if (input.type === 'password') {
      input.type = 'text';
      if (btn) btn.textContent = '🙈';
    } else {
      input.type = 'password';
      if (btn) btn.textContent = '👁️';
    }
  }

  async handleGoogleSignIn() {
    if (!window.NSR_CONFIG?.auth || !window.NSR_CONFIG?.googleProvider) {
      window.notifService?.showToast('Firebase Auth SDK is not loaded. Cannot perform Google authentication.', 'error');
      return;
    }

    try {
      window.notifService?.showToast('Connecting to Google Authentication...', 'info');
      const result = await window.NSR_CONFIG.auth.signInWithPopup(window.NSR_CONFIG.googleProvider);
      const user = result.user;

      // Default role for ALL new Google sign-ups is strictly 'customer'
      let assignedRole = 'customer';

      if (window.NSR_CONFIG.db) {
        const userDocRef = window.NSR_CONFIG.db.collection('users').doc(user.uid);
        const docSnap = await userDocRef.get();
        if (docSnap.exists) {
          const data = docSnap.data();
          assignedRole = data.role || 'customer';
          await userDocRef.update({ lastLoginAt: new Date().toISOString() });
        } else {
          // Save new user profile (NEVER store passwords)
          await userDocRef.set({
            uid: user.uid,
            displayName: user.displayName || user.email.split('@')[0],
            email: user.email,
            photoURL: user.photoURL || '',
            provider: 'google.com',
            role: 'customer', // Safe default role
            createdAt: new Date().toISOString(),
            lastLoginAt: new Date().toISOString()
          });
        }
      }

      this.isLoggedIn = true;
      this.currentRole = assignedRole;
      this.currentUser = { email: user.email, uid: user.uid, role: assignedRole, photoURL: user.photoURL };

      this.updateAuthUI();

      window.auditLogger?.logEvent({
        action: 'GOOGLE_SIGNIN_SUCCESS',
        userRole: assignedRole,
        result: 'SUCCESS',
        details: `Google Auth for ${user.email}`
      });

      window.notifService?.showToast(`Signed in with Google as ${user.displayName || user.email}`, 'success');
      document.getElementById('authModal')?.classList.remove('show');

      const redirectView = window.authGuard?.getRoleDefaultRedirect(assignedRole) || 'customer-portal';
      this.switchView(redirectView);
      return;

    } catch (err) {
      console.error("🚨 Google Sign-In Failed:", err.code, err.message);

      let userErrorMsg = 'Google Sign-In failed.';
      if (err.code === 'auth/api-key-not-valid-please-pass-a-valid-api-key' || err.code === 'auth/invalid-api-key') {
        userErrorMsg = '🚫 Firebase API Key is invalid. Please set your valid Web API Key in Firebase Console.';
      } else if (err.code === 'auth/popup-closed-by-user') {
        userErrorMsg = 'Google Sign-In popup was closed before completing.';
      } else if (err.code === 'auth/popup-blocked') {
        userErrorMsg = 'Google Sign-In popup was blocked by browser. Please allow popups for this site.';
      } else if (err.message) {
        userErrorMsg = `Google Auth Error: ${err.message}`;
      }

      window.auditLogger?.logEvent({
        action: 'GOOGLE_SIGNIN_FAILED',
        userRole: 'unknown',
        result: 'DENIED',
        details: `Google Auth error (${err.code}): ${err.message}`
      });

      // STRICT SECURITY ENFORCEMENT: STOP EXECUTION IMMEDIATELY. NO SESSION, NO FALLBACK, NO REDIRECT!
      window.notifService?.showToast(userErrorMsg, 'error');
      return;
    }
  }

  async handleSignIn() {
    const email = document.getElementById('authEmail')?.value?.trim();
    const password = document.getElementById('authPassword')?.value;
    const SUPER_ADMIN_EMAIL = 'syamratnam123@gmail.com';

    if (!email || !password) {
      window.notifService?.showToast('Please enter both email and password.', 'warning');
      return;
    }

    if (!window.NSR_CONFIG?.auth) {
      window.notifService?.showToast('Firebase Auth SDK is not initialized.', 'error');
      return;
    }

    // Safe Auth Timeout Guard (8 seconds max)
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Authentication operation timed out. Please try again.')), 8000)
    );

    let authenticatedUser = null;
    let trustedRole = 'customer';

    try {
      console.log("[AUTH] Starting Firebase authentication");
      console.log("[AUTH] Firebase project ID:", window.NSR_CONFIG.config?.projectId || 'unknown');
      window.notifService?.showToast('Authenticating credentials with Firebase Auth...', 'info');

      // STAGE 1: AUTHENTICATING
      console.log("[AUTH] Calling signInWithEmailAndPassword");
      const authTask = window.NSR_CONFIG.auth.signInWithEmailAndPassword(email, password);
      const authResult = await Promise.race([authTask, timeoutPromise]);
      authenticatedUser = authResult.user;

      console.log("[AUTH] Firebase authentication completed");
      console.log("[AUTH] Firebase UID:", authenticatedUser.uid);

      // STAGE 2: LOADING_PROFILE & VERIFYING_ROLE
      const uid = authenticatedUser.uid;
      const isSuperadminAccount = email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
      window.notifService?.showToast(`Auth SUCCESS (UID: ${uid.substring(0, 8)}...). Loading user profile...`, 'info');

      console.log("[AUTH] Loading user profile from Firestore");
      if (window.NSR_CONFIG?.db && uid) {
        try {
          const userDocRef = window.NSR_CONFIG.db.collection('users').doc(uid);
          const profileTask = userDocRef.get();
          const docSnap = await Promise.race([profileTask, timeoutPromise]);

          if (docSnap.exists) {
            const userData = docSnap.data();
            trustedRole = isSuperadminAccount ? 'superadmin' : (userData.role || 'customer');
            await userDocRef.set({
              uid: uid,
              email: email,
              role: trustedRole,
              status: 'active',
              displayName: isSuperadminAccount ? 'Superadmin' : (userData.displayName || email.split('@')[0]),
              updatedAt: new Date().toISOString(),
              lastLoginAt: new Date().toISOString()
            }, { merge: true });
          } else {
            trustedRole = isSuperadminAccount ? 'superadmin' : 'customer';
            await userDocRef.set({
              uid: uid,
              email: email,
              role: trustedRole,
              status: 'active',
              displayName: isSuperadminAccount ? 'Superadmin' : email.split('@')[0],
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              lastLoginAt: new Date().toISOString()
            });
          }
        } catch (dbErr) {
          console.warn("[AUTH] Firestore profile fetch note:", dbErr.message);
          if (isSuperadminAccount) trustedRole = 'superadmin';
        }
      } else {
        if (isSuperadminAccount) trustedRole = 'superadmin';
      }

      console.log("[AUTH] User profile loaded. Role:", trustedRole);
      console.log("[AUTH] Authorization successful. Redirecting to /admin-erp");
      window.notifService?.showToast(`Role verified as ${this.getRoleLabel(trustedRole)}. Redirecting...`, 'info');

      // STAGE 3: REDIRECTING
      this.isLoggedIn = true;
      this.currentRole = trustedRole;
      this.currentUser = { email: email, role: trustedRole, uid: uid };

      // Clear password input field
      const passEl = document.getElementById('authPassword');
      if (passEl) passEl.value = '';

      this.updateAuthUI();

      window.auditLogger?.logEvent({
        action: trustedRole === 'superadmin' ? 'SUPERADMIN_LOGIN' : 'USER_LOGIN',
        userRole: trustedRole,
        result: 'SUCCESS',
        details: `Firebase Auth UID: ${uid} | Role: ${trustedRole}`
      });

      window.notifService?.showToast(`Signed in successfully as ${this.getRoleLabel(trustedRole)}`, 'success');
      document.getElementById('authModal')?.classList.remove('show');

      const redirectView = window.authGuard?.getRoleDefaultRedirect(trustedRole) || (trustedRole === 'superadmin' ? 'admin-dashboard' : 'customer-portal');
      this.switchView(redirectView);

    } catch (authErr) {
      console.error("🚨 [AUTH ERROR]", authErr.code || 'TIMEOUT', authErr.message);

      let userErrorMsg = 'Invalid email or password.';
      if (authErr.code === 'auth/wrong-password' || authErr.code === 'auth/invalid-credential') {
        userErrorMsg = 'Incorrect email or password. Please check your credentials.';
      } else if (authErr.code === 'auth/user-not-found') {
        userErrorMsg = 'No account found with this email address.';
      } else if (authErr.code === 'auth/api-key-not-valid-please-pass-a-valid-api-key' || authErr.code === 'auth/invalid-api-key') {
        userErrorMsg = '🚫 Firebase API Key is invalid. Please check your Firebase project configuration.';
      } else if (authErr.message) {
        userErrorMsg = authErr.message;
      }

      window.auditLogger?.logEvent({
        action: 'LOGIN_FAILED',
        userRole: 'unknown',
        result: 'AUTHENTICATION_DENIED',
        details: `Firebase Auth error (${authErr.code || 'TIMEOUT'}): ${authErr.message}`
      });

      window.notifService?.showToast(userErrorMsg, 'error');
    } finally {
      console.log("[AUTH] Authentication process completed.");
    }
  }

  async handleSignUp() {
    const name = document.getElementById('regName')?.value?.trim();
    const phone = document.getElementById('regPhone')?.value?.trim();
    const email = document.getElementById('regEmail')?.value?.trim();
    const password = document.getElementById('regPassword')?.value;
    const category = document.getElementById('regCategory')?.value || 'Individual';

    if (!name || !phone || !email || !password) {
      window.notifService?.showToast('Please fill in all required registration fields.', 'warning');
      return;
    }

    if (password.length < 6) {
      window.notifService?.showToast('Password must be at least 6 characters.', 'warning');
      return;
    }

    if (!window.NSR_CONFIG?.auth) {
      window.notifService?.showToast('Firebase Auth SDK is not initialized.', 'error');
      return;
    }

    try {
      window.notifService?.showToast('Creating account in Firebase Auth...', 'info');

      // 1. Create User in Firebase Authentication
      const authResult = await window.NSR_CONFIG.auth.createUserWithEmailAndPassword(email, password);
      const user = authResult.user;

      // Update user display name in Firebase Auth profile
      if (user.updateProfile) {
        await user.updateProfile({ displayName: name }).catch(e => console.warn(e));
      }

      const uid = user.uid;

      // 2. Save User Document & Customer Record in Firestore Database
      if (window.NSR_CONFIG?.db && uid) {
        window.notifService?.showToast('Saving user profile to Firestore...', 'info');

        // Create user role record in 'users' collection
        await window.NSR_CONFIG.db.collection('users').doc(uid).set({
          uid: uid,
          displayName: name,
          email: email,
          phone: phone,
          category: category,
          role: 'customer', // Safe default role for self-registration
          status: 'active',
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString()
        });

        // Create customer record in 'customers' collection
        await window.NSR_CONFIG.db.collection('customers').doc(`cust-${uid}`).set({
          id: `cust-${uid}`,
          userId: uid,
          name: name,
          email: email,
          phone: phone,
          category: category,
          location: 'Nellore',
          totalOrders: 0,
          totalSpent: 0,
          outstandingDues: 0,
          createdAt: new Date().toISOString()
        });

        console.log(`🔥 Created user and customer records in Firestore for UID: ${uid}`);
      }

      // Also register in local CRM module
      window.crmWorkersModule?.addNewCustomer({
        name,
        category,
        phone,
        email,
        location: 'Nellore'
      });

      // Set authenticated session state
      this.isLoggedIn = true;
      this.currentRole = 'customer';
      this.currentUser = { email, displayName: name, phone, uid, role: 'customer' };

      // Clear registration form inputs
      const form = document.getElementById('signUpForm');
      if (form) form.reset();

      this.updateAuthUI();

      window.auditLogger?.logEvent({
        action: 'USER_REGISTRATION',
        userRole: 'customer',
        result: 'SUCCESS',
        details: `Registered new account ${email} (UID: ${uid})`
      });

      window.notifService?.showToast(`Account registered successfully! Welcome, ${name}`, 'success');
      document.getElementById('authModal')?.classList.remove('show');

      // Redirect new user to Customer Portal
      this.switchView('customer-portal');

    } catch (err) {
      console.error("🚨 Registration Failed:", err.code, err.message);

      let errorMsg = 'Failed to register account.';
      if (err.code === 'auth/email-already-in-use') {
        errorMsg = 'An account already exists with this email address. Please sign in instead.';
      } else if (err.code === 'auth/invalid-email') {
        errorMsg = 'Invalid email address format.';
      } else if (err.code === 'auth/weak-password') {
        errorMsg = 'Password is too weak. Please use at least 6 characters.';
      } else if (err.message) {
        errorMsg = err.message;
      }

      window.auditLogger?.logEvent({
        action: 'REGISTRATION_FAILED',
        userRole: 'unknown',
        result: 'DENIED',
        details: `Registration error (${err.code}): ${err.message}`
      });

      window.notifService?.showToast(errorMsg, 'error');
    }
  }
}

// Instantiate on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  window.app = new AppEngine();
  window.app.init();
});

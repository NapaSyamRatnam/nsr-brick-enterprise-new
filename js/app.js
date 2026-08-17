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
    this.updateAuthUI();
    
    this.switchView('public-landing');
    window.notifService?.renderBellBadge();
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
      window.auditLogger?.logEvent({
        action: 'LOGOUT',
        userRole: this.currentRole,
        result: 'SUCCESS'
      });

      this.isLoggedIn = false;
      this.currentRole = 'customer';
      this.currentUser = null;

      this.updateAuthUI();
      window.notifService?.showToast('Signed out successfully', 'info');
      this.switchView('public-landing');
    } else {
      document.getElementById('authModal')?.classList.add('show');
    }
  }

  bindNavigation() {
    document.querySelectorAll('[data-view]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const targetView = btn.getAttribute('data-view');
        this.switchView(targetView);
      });
    });

    const toggleBtn = document.getElementById('mobileMenuToggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        document.querySelector('.nav-links')?.classList.toggle('active');
      });
    }
  }

  bindRoleSwitcher() {
    // Role switcher disabled in client UI for tamper prevention
  }

  getRoleLabel(role) {
    const labels = {
      'superadmin': '👑 Super Admin',
      'admin': '🧑‍💼 Admin Manager',
      'production': '🏭 Production Manager',
      'logistics': '🚚 Delivery Manager',
      'worker': '👷 Factory Worker',
      'customer': '👤 Client / Customer',
      'builder': '🏗️ Builder Partner'
    };
    const norm = window.authGuard ? window.authGuard.normalizeRole(role) : role;
    return labels[norm] || role;
  }

  switchView(viewId) {
    let targetViewId = viewId;
    let scrollToId = null;

    if (viewId === 'public-products') {
      targetViewId = 'public-landing';
      scrollToId = 'productsSection';
    } else if (viewId === 'public-gallery') {
      targetViewId = 'public-landing';
      scrollToId = 'publicGalleryGrid';
    }

    // Centralized RBAC Route Guard Verification
    if (window.authGuard) {
      const routeCheck = window.authGuard.verifyRouteAccess(targetViewId, this.currentRole, this.isLoggedIn);
      if (!routeCheck.allowed) {
        targetViewId = routeCheck.redirect;
      }
    }

    this.currentView = targetViewId;

    // Hide all view containers
    document.querySelectorAll('.app-view-container').forEach(el => {
      el.classList.remove('active');
    });

    // Show selected view container
    const targetEl = document.getElementById(`view-${targetViewId}`);
    if (targetEl) {
      targetEl.classList.add('active');
    }

    // Highlight active nav links
    document.querySelectorAll('[data-view]').forEach(link => {
      if (link.getAttribute('data-view') === viewId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Scroll handling
    if (scrollToId) {
      const scrollTarget = document.getElementById(scrollToId);
      if (scrollTarget) scrollTarget.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Refresh active view data if authorized
    if (targetViewId === 'admin-dashboard') window.adminDashboard?.init();
    if (targetViewId === 'admin-orders') window.orderModule?.renderOrdersTable();
    if (targetViewId === 'admin-kiln') window.kilnModule?.renderKilnGrid();
    if (targetViewId === 'admin-inventory') window.inventoryModule?.renderInventory();
    if (targetViewId === 'admin-payments') window.paymentsModule?.renderPaymentsTable();
  }

  bindModals() {
    document.querySelectorAll('.btn-close-modal, [data-dismiss="modal"]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.remove('show'));
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          backdrop.classList.remove('show');
        }
      });
    });
  }

  switchAuthTab(tab) {
    const signInForm = document.getElementById('signInForm');
    const signUpForm = document.getElementById('signUpForm');
    const tabSignInBtn = document.getElementById('tabSignInBtn');
    const tabSignUpBtn = document.getElementById('tabSignUpBtn');
    const title = document.getElementById('authModalTitle');

    if (tab === 'signin') {
      signInForm.style.display = 'block';
      signUpForm.style.display = 'none';
      tabSignInBtn.style.borderBottom = '3px solid var(--primary)';
      tabSignInBtn.style.fontWeight = '700';
      tabSignInBtn.style.color = 'var(--secondary-dark)';
      tabSignUpBtn.style.borderBottom = 'none';
      tabSignUpBtn.style.fontWeight = 'normal';
      tabSignUpBtn.style.color = '#64748b';
      if (title) title.textContent = '🔐 Sign In to NSR Brick';
    } else {
      signInForm.style.display = 'none';
      signUpForm.style.display = 'block';
      tabSignUpBtn.style.borderBottom = '3px solid var(--primary)';
      tabSignUpBtn.style.fontWeight = '700';
      tabSignUpBtn.style.color = 'var(--secondary-dark)';
      tabSignInBtn.style.borderBottom = 'none';
      tabSignInBtn.style.fontWeight = 'normal';
      tabSignInBtn.style.color = '#64748b';
      if (title) title.textContent = '📝 Create Client Account';
    }
  }

  handleSignIn() {
    const email = document.getElementById('authEmail')?.value?.trim();
    const password = document.getElementById('authPassword')?.value;

    const admin = window.localStore.getItem('adminUser') || { username: 'syamratnam123@gmail.com', password: 'Syam@1417' };

    let roleSelect = 'customer';

    if (email === admin.username || email === admin.email) {
      if (password !== admin.password) {
        window.notifService?.showToast('Invalid Admin Password', 'error');
        window.auditLogger?.logEvent({ action: 'LOGIN_FAILED', userRole: 'superadmin', result: 'INVALID_PASSWORD', details: `Failed admin login for ${email}` });
        return;
      }
      roleSelect = 'superadmin';
    } else if (password === admin.password) {
      roleSelect = 'superadmin';
    }

    this.isLoggedIn = true;
    this.currentRole = roleSelect;
    this.currentUser = { email: email || 'user@nsrbrick.com', role: roleSelect };

    this.updateAuthUI();

    window.auditLogger?.logEvent({
      action: roleSelect === 'superadmin' ? 'SUPERADMIN_LOGIN' : 'USER_LOGIN',
      userRole: roleSelect,
      result: 'SUCCESS'
    });

    window.notifService?.showToast(`Logged in successfully as ${this.getRoleLabel(roleSelect)}`, 'success');
    document.getElementById('authModal')?.classList.remove('show');

    // Route dynamically based on assigned role
    const redirectView = window.authGuard?.getRoleDefaultRedirect(roleSelect) || 'customer-portal';
    this.switchView(redirectView);
  }

  handleSignUp() {
    const name = document.getElementById('regName')?.value;
    const phone = document.getElementById('regPhone')?.value;
    const email = document.getElementById('regEmail')?.value;
    const cat = document.getElementById('regCategory')?.value;

    window.crmWorkersModule?.addNewCustomer({
      name,
      category: cat,
      phone,
      email,
      location: 'Nellore'
    });

    this.isLoggedIn = true;
    this.currentRole = 'customer';
    this.currentUser = { email, role: 'customer' };

    this.updateAuthUI();
    this.switchView('customer-portal');
  }
}

// Instantiate on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  window.app = new AppEngine();
  window.app.init();
});

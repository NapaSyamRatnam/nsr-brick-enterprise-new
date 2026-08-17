/**
 * 🧱 NSR BRICK ENTERPRISE - MAIN APPLICATION CONTROLLER
 */

class AppEngine {
  constructor() {
    this.currentRole = 'SUPER_ADMIN'; // Default view mode
    this.currentView = 'public-landing';
    this.isLoggedIn = false;
  }

  init() {
    console.log("🚀 Initializing NSR Brick Enterprise Master Engine...");
    
    this.bindNavigation();
    this.bindRoleSwitcher();
    this.bindModals();
    this.initializeModules();
    this.updateAuthUI();
    
    // Check initial view based on role
    this.switchView('public-landing');
    
    // Initialize notification badge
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

    if (roleSwitcher) roleSwitcher.style.display = 'none';

    if (this.isLoggedIn) {
      if (authBtn) {
        authBtn.innerHTML = '🚪 Sign Out';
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
      this.isLoggedIn = false;
      this.updateAuthUI();
      window.notifService?.showToast('Signed out successfully', 'info');
      this.switchView('public-landing');
    } else {
      document.getElementById('authModal')?.classList.add('show');
    }
  }

  bindNavigation() {
    // Nav links
    document.querySelectorAll('[data-view]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const targetView = btn.getAttribute('data-view');
        this.switchView(targetView);
      });
    });

    // Mobile nav toggle
    const toggleBtn = document.getElementById('mobileMenuToggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        document.querySelector('.nav-links')?.classList.toggle('active');
      });
    }
  }

  bindRoleSwitcher() {
    const roleSelect = document.getElementById('globalRoleSelector');
    if (roleSelect) {
      roleSelect.addEventListener('change', (e) => {
        this.currentRole = e.target.value;
        window.notifService?.showToast(`Role switched to: ${this.getRoleLabel(this.currentRole)}`, 'info');
        
        // Auto navigate to relevant view for the selected role
        if (this.currentRole === 'CUSTOMER') {
          this.switchView('customer-portal');
        } else if (this.currentRole === 'PRODUCTION_MGR') {
          this.switchView('admin-production');
        } else if (this.currentRole === 'DELIVERY_MGR') {
          this.switchView('admin-transport');
        } else {
          this.switchView('admin-dashboard');
        }
      });
    }
  }

  getRoleLabel(role) {
    const labels = {
      'SUPER_ADMIN': '👑 Super Admin',
      'ADMIN_MGR': '🧑‍💼 Admin Manager',
      'PRODUCTION_MGR': '🏭 Production Manager',
      'DELIVERY_MGR': '🚚 Delivery Manager',
      'WORKER': '👷 Factory Worker',
      'CUSTOMER': '👤 Client / Customer'
    };
    return labels[role] || role;
  }

  switchView(viewId) {
    this.currentView = viewId;

    let targetViewId = viewId;
    let scrollToId = null;

    if (viewId === 'public-products') {
      targetViewId = 'public-landing';
      scrollToId = 'publicProductsGrid';
    } else if (viewId === 'public-gallery') {
      targetViewId = 'public-landing';
      scrollToId = 'publicGalleryGrid';
    }

    // Hide all view containers
    document.querySelectorAll('.app-view-container').forEach(el => {
      el.classList.remove('active');
    });

    // Show selected view
    const targetEl = document.getElementById(`view-${targetViewId}`);
    if (targetEl) {
      targetEl.classList.add('active');
    }

    // Highlight nav link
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
      if (scrollTarget) {
        scrollTarget.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Refresh active view data if needed
    if (viewId === 'admin-dashboard') window.adminDashboard?.init();
    if (viewId === 'admin-orders') window.orderModule?.renderOrdersTable();
    if (viewId === 'admin-kiln') window.kilnModule?.renderKilnGrid();
    if (viewId === 'admin-inventory') window.inventoryModule?.renderInventory();
    if (viewId === 'admin-payments') window.paymentsModule?.renderPaymentsTable();
  }

  bindModals() {
    // Universal close buttons
    document.querySelectorAll('.btn-close-modal, [data-dismiss="modal"]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.remove('show'));
      });
    });

    // Backdrop click close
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

    let roleSelect = 'CUSTOMER';

    if (email === admin.username || email === admin.email) {
      if (password !== admin.password) {
        window.notifService?.showToast('Invalid Admin Password', 'error');
        return;
      }
      roleSelect = 'SUPER_ADMIN';
    } else if (password === admin.password) {
      roleSelect = 'SUPER_ADMIN';
    }

    this.isLoggedIn = true;
    this.currentRole = roleSelect;

    this.updateAuthUI();
    window.notifService?.showToast(`Logged in successfully as ${this.getRoleLabel(roleSelect)}`, 'success');
    document.getElementById('authModal')?.classList.remove('show');

    if (roleSelect === 'CUSTOMER') {
      this.switchView('customer-portal');
    } else {
      this.switchView('admin-dashboard');
    }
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
    this.currentRole = 'CUSTOMER';
    const globalSelector = document.getElementById('globalRoleSelector');
    if (globalSelector) globalSelector.value = 'CUSTOMER';

    this.updateAuthUI();
    window.notifService?.showToast(`Welcome ${name}! Your account has been registered.`, 'success');
    document.getElementById('authModal')?.classList.remove('show');
    this.switchView('customer-portal');
  }
}

// Instantiate on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  window.app = new AppEngine();
  window.app.init();
});

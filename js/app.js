/**
 * 🧱 NSR BRICK ENTERPRISE - MAIN APPLICATION CONTROLLER
 */

class AppEngine {
  constructor() {
    this.currentRole = 'SUPER_ADMIN'; // Default view mode
    this.currentView = 'public-landing';
  }

  init() {
    console.log("🚀 Initializing NSR Brick Enterprise Master Engine...");
    
    this.bindNavigation();
    this.bindRoleSwitcher();
    this.bindModals();
    this.initializeModules();
    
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

    // Hide all view containers
    document.querySelectorAll('.app-view-container').forEach(el => {
      el.classList.remove('active');
    });

    // Show selected view
    const targetEl = document.getElementById(`view-${viewId}`);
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

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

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
}

// Instantiate on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  window.app = new AppEngine();
  window.app.init();
});

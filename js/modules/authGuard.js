/**
 * 🧱 NSR BRICK ENTERPRISE - CENTRALIZED AUTH GUARD & ROLE-BASED ACCESS CONTROL (RBAC)
 */

class AuthGuardService {
  constructor() {
    this.ROLES = {
      SUPERADMIN: 'superadmin',
      ADMIN: 'admin',
      PRODUCTION: 'production',
      LOGISTICS: 'logistics',
      WORKER: 'worker',
      BUILDER: 'builder',
      CUSTOMER: 'customer'
    };

    // Strict View Permission Matrix
    this.VIEW_PERMISSIONS = {
      'public-landing': ['*'],
      'public-products': ['*'],
      'public-gallery': ['*'],
      'public-contact': ['*'],
      'view-403': ['*'],

      // Customer / Builder Portal
      'customer-portal': ['customer', 'builder', 'superadmin', 'admin'],

      // COMPLETE ADMIN ERP (STRICT SUPERADMIN ONLY)
      'admin-dashboard': ['superadmin'],

      // Role-Restricted Admin Modules
      'admin-orders': ['superadmin', 'admin'],
      'admin-production': ['superadmin', 'admin', 'production'],
      'admin-kiln': ['superadmin', 'admin', 'production'],
      'admin-inventory': ['superadmin', 'admin', 'production'],
      'admin-transport': ['superadmin', 'admin', 'logistics'],
      'admin-payments': ['superadmin', 'admin'],
      'admin-crm': ['superadmin', 'admin'],
      'admin-workers': ['superadmin', 'admin', 'worker'],
      'admin-reports': ['superadmin', 'admin']
    };
  }

  // Normalizes role values (e.g. SUPER_ADMIN -> superadmin)
  normalizeRole(rawRole) {
    if (!rawRole) return this.ROLES.CUSTOMER;
    const r = String(rawRole).toLowerCase();
    if (r.includes('super')) return this.ROLES.SUPERADMIN;
    if (r.includes('admin')) return this.ROLES.ADMIN;
    if (r.includes('prod')) return this.ROLES.PRODUCTION;
    if (r.includes('delivery') || r.includes('logistics') || r.includes('transport')) return this.ROLES.LOGISTICS;
    if (r.includes('work')) return this.ROLES.WORKER;
    if (r.includes('build')) return this.ROLES.BUILDER;
    return this.ROLES.CUSTOMER;
  }

  // Verifies if a user role is permitted to access a given view ID
  canAccess(viewId, userRole) {
    const role = this.normalizeRole(userRole);
    const allowedRoles = this.VIEW_PERMISSIONS[viewId];

    if (!allowedRoles) return true; // Default allow if unspecified view
    if (allowedRoles.includes('*')) return true;

    // Superadmin has absolute system-wide access
    if (role === this.ROLES.SUPERADMIN) return true;

    return allowedRoles.includes(role);
  }

  // Evaluates route access, displaying 403 Access Denied if unauthorized
  verifyRouteAccess(targetView, userRole, isLoggedIn) {
    const normalizedRole = this.normalizeRole(userRole);

    // If view requires authentication and user is not logged in
    const isPublicView = targetView.startsWith('public-') || targetView === 'view-403';
    if (!isPublicView && !isLoggedIn) {
      window.notifService?.showToast('Authentication required. Please sign in.', 'warning');
      return { allowed: false, redirect: 'public-landing' };
    }

    if (!this.canAccess(targetView, normalizedRole)) {
      this.handleUnauthorizedAccess(targetView, normalizedRole);
      return { allowed: false, redirect: 'view-403' };
    }

    return { allowed: true, redirect: targetView };
  }

  // Handles 403 Access Denied condition and logs audit security event
  handleUnauthorizedAccess(attemptedView, userRole) {
    console.warn(`🚨 SECURITY DENIAL [403]: Role '${userRole}' attempted unauthorized access to view '${attemptedView}'`);

    window.auditLogger?.logEvent({
      action: 'UNAUTHORIZED_ACCESS_ATTEMPT',
      module: attemptedView,
      userRole: userRole,
      result: 'DENIED_403',
      details: `Role ${userRole} tried accessing protected view ${attemptedView}`
    });

    window.notifService?.showToast(`🚫 403 Access Denied: You do not have permission to access ${attemptedView}`, 'error');
  }

  // Gets appropriate initial post-login dashboard redirect for each role
  getRoleDefaultRedirect(rawRole) {
    const role = this.normalizeRole(rawRole);
    switch (role) {
      case this.ROLES.SUPERADMIN:
        return 'admin-dashboard';
      case this.ROLES.ADMIN:
        return 'admin-orders';
      case this.ROLES.PRODUCTION:
        return 'admin-production';
      case this.ROLES.LOGISTICS:
        return 'admin-transport';
      case this.ROLES.WORKER:
        return 'admin-workers';
      case this.ROLES.BUILDER:
      case this.ROLES.CUSTOMER:
      default:
        return 'customer-portal';
    }
  }
}

window.authGuard = new AuthGuardService();

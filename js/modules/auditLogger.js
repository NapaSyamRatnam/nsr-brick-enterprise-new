/**
 * 🧱 NSR BRICK ENTERPRISE - REAL-TIME SECURITY AUDIT LOGGING ENGINE
 */

class AuditLoggerService {
  constructor() {
    this.logCollection = 'audit_logs';
  }

  logEvent(eventData) {
    const timestamp = new Date().toISOString();
    const currentUser = window.app?.currentUser || { email: 'anonymous', role: window.app?.currentRole || 'guest' };

    const entry = {
      id: `AUDIT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: timestamp,
      userId: currentUser.email,
      userRole: eventData.userRole || currentUser.role,
      action: eventData.action || 'SYSTEM_EVENT',
      module: eventData.module || 'CORE',
      documentId: eventData.documentId || 'N/A',
      result: eventData.result || 'SUCCESS',
      details: eventData.details || '',
      userAgent: navigator.userAgent
    };

    // 1. Write to localStore
    const logs = window.localStore.getItem(this.logCollection, []);
    logs.unshift(entry);
    if (logs.length > 200) logs.pop(); // Keep recent 200 security logs
    window.localStore.setItem(this.logCollection, logs);

    // 2. Write to Firestore if live Firebase is active
    if (window.NSR_CONFIG?.isLiveFirebase && window.NSR_CONFIG?.db) {
      try {
        window.NSR_CONFIG.db.collection(this.logCollection).add(entry);
      } catch (err) {
        console.warn("Audit Log Firestore sync warning:", err.message);
      }
    }

    console.log(`🛡️ [AUDIT LOG]: ${entry.action} | Role: ${entry.userRole} | Result: ${entry.result}`);
    return entry;
  }

  getLogs() {
    return window.localStore.getItem(this.logCollection, []);
  }
}

window.auditLogger = new AuditLoggerService();

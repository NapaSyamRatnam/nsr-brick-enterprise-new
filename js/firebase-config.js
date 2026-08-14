/**
 * 🧱 NSR BRICK ENTERPRISE - FIREBASE CONFIGURATION & FALLBACK STORE
 */

// Fallback configuration if custom Firebase credentials are not yet initialized
const defaultFirebaseConfig = {
  apiKey: "AIzaSyNSRBrickEnterpriseKeySample2026",
  authDomain: "nsr-brick-enterprise.firebaseapp.com",
  projectId: "nsr-brick-enterprise",
  storageBucket: "nsr-brick-enterprise.appspot.com",
  messagingSenderId: "987654321098",
  appId: "1:987654321098:web:a1b2c3d4e5f6g7h8"
};

// Global Firebase state & LocalStore Service
window.NSR_CONFIG = {
  isLiveFirebase: false,
  firebaseApp: null,
  db: null,
  auth: null
};

// Local Storage Fallback Engine for instant offline/demo testing
class LocalStoreService {
  constructor() {
    this.storagePrefix = 'nsr_brick_db_';
  }

  getItem(key, defaultValue = []) {
    try {
      const data = localStorage.getItem(this.storagePrefix + key);
      return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
      console.warn(`Error reading ${key} from LocalStorage:`, e);
      return defaultValue;
    }
  }

  setItem(key, data) {
    try {
      localStorage.getItem // test check
      localStorage.setItem(this.storagePrefix + key, JSON.stringify(data));
      // Trigger a custom event for local realtime listeners!
      window.dispatchEvent(new CustomEvent(`nsr_db_update_${key}`, { detail: data }));
      return true;
    } catch (e) {
      console.error(`Error writing ${key} to LocalStorage:`, e);
      return false;
    }
  }

  onSnapshot(key, callback) {
    // Return initial data
    const initial = this.getItem(key);
    callback(initial);

    // Listen for local updates
    const handler = (e) => callback(e.detail);
    window.addEventListener(`nsr_db_update_${key}`, handler);
    return () => window.removeEventListener(`nsr_db_update_${key}`, handler);
  }
}

window.localStore = new LocalStoreService();
console.log("🧱 NSR Brick Enterprise Data Engine Initialized (Ready with Dual Mode)");

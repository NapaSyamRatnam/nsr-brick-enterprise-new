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

// Initialize Firebase if window.firebase SDK is available
try {
  if (typeof firebase !== 'undefined' && firebase.initializeApp) {
    window.NSR_CONFIG.firebaseApp = firebase.initializeApp(defaultFirebaseConfig);
    if (firebase.firestore) window.NSR_CONFIG.db = firebase.firestore();
    if (firebase.auth) window.NSR_CONFIG.auth = firebase.auth();
    if (firebase.analytics) window.NSR_CONFIG.analytics = firebase.analytics();
    window.NSR_CONFIG.isLiveFirebase = true;
    console.log("🔥 Firebase SDK Initialized for Project: nsr-brick-enterprise");
  }
} catch (err) {
  console.info("ℹ️ Running in LocalStore Fallback Mode:", err.message);
}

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
      localStorage.setItem(this.storagePrefix + key, JSON.stringify(data));
      window.dispatchEvent(new CustomEvent(`nsr_db_update_${key}`, { detail: data }));
      return true;
    } catch (e) {
      console.error(`Error writing ${key} to LocalStorage:`, e);
      return false;
    }
  }

  onSnapshot(key, callback) {
    const initial = this.getItem(key);
    callback(initial);
    const handler = (e) => callback(e.detail);
    window.addEventListener(`nsr_db_update_${key}`, handler);
    return () => window.removeEventListener(`nsr_db_update_${key}`, handler);
  }
}

window.localStore = new LocalStoreService();
console.log("🧱 NSR Brick Enterprise Data Engine Initialized (Ready with Dual Mode)");

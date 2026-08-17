/**
 * 🧱 NSR BRICK ENTERPRISE - FIREBASE CONFIGURATION & FALLBACK STORE
 */

// Default Firebase Web SDK Configuration for Project: nsr-brick-enterprise
const defaultFirebaseConfig = {
  apiKey: "AIzaSyA-aGMNNEvCDlKidN_mc0vdJf6VFv8emps",
  authDomain: "nsr-brick-enterprise-syam.firebaseapp.com",
  projectId: "nsr-brick-enterprise-syam",
  storageBucket: "nsr-brick-enterprise-syam.firebasestorage.app",
  messagingSenderId: "1055750240500",
  appId: "1:1055750240500:web:4dd39125d7ba9ac4aa86a1"
};

// Clean legacy localStorage overrides to ensure production project nsr-brick-enterprise-syam is strictly used
try {
  localStorage.removeItem('nsr_custom_firebase_config');
} catch (e) {}

let activeFirebaseConfig = defaultFirebaseConfig;

// Global Firebase state & LocalStore Service
window.NSR_CONFIG = {
  isLiveFirebase: false,
  firebaseApp: null,
  db: null,
  auth: null,
  googleProvider: null,
  config: activeFirebaseConfig
};

// Initialize Firebase if window.firebase SDK is available
try {
  if (typeof firebase !== 'undefined' && firebase.initializeApp) {
    window.NSR_CONFIG.firebaseApp = firebase.initializeApp(activeFirebaseConfig);
    if (firebase.firestore) window.NSR_CONFIG.db = firebase.firestore();
    if (firebase.auth) {
      window.NSR_CONFIG.auth = firebase.auth();
      window.NSR_CONFIG.googleProvider = new firebase.auth.GoogleAuthProvider();
    }
    if (firebase.analytics) window.NSR_CONFIG.analytics = firebase.analytics();
    window.NSR_CONFIG.isLiveFirebase = true;
    console.log("🔥 Firebase SDK Initialized for Project:", activeFirebaseConfig.projectId);
  }
} catch (err) {
  console.warn("ℹ️ Firebase Initialization Note:", err.message);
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

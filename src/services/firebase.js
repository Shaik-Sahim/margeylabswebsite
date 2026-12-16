import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  onIdTokenChanged,
  signOut,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  sendPasswordResetEmail
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Read from .env or runtime localStorage configuration
const getFirebaseConfig = () => {
  const envKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const envProject = import.meta.env.VITE_FIREBASE_PROJECT_ID;

  if (envKey && envKey.trim() !== "" && envKey !== "YOUR_API_KEY" && envProject && envProject.trim() !== "") {
    return {
      apiKey: envKey,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
      projectId: envProject,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID,
      measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
    };
  }

  const storedConfig = typeof window !== 'undefined' ? localStorage.getItem("ml_firebase_custom_config") : null;
  if (storedConfig) {
    try {
      const parsed = JSON.parse(storedConfig);
      if (parsed.apiKey && parsed.projectId) {
        return parsed;
      }
    } catch (e) {}
  }

  return null;
};

const activeConfig = getFirebaseConfig();
export const isFirebaseConfigured = Boolean(activeConfig?.apiKey && activeConfig?.projectId);

let app = null;
let authInstance = null;
let dbInstance = null;
let analyticsInstance = null;
const googleProvider = new GoogleAuthProvider();

if (isFirebaseConfigured) {
  try {
    app = initializeApp(activeConfig);
    authInstance = getAuth(app);
    dbInstance = getFirestore(app);
    if (typeof window !== 'undefined') {
      isSupported().then(yes => {
        if (yes) analyticsInstance = getAnalytics(app);
      }).catch(() => {});
    }
    console.log("⚡ Firebase Auth connected live:", activeConfig.projectId);
  } catch (err) {
    console.error("Firebase Auth initialization error:", err);
  }
}


export const saveFirebaseRuntimeConfig = (configObj) => {
  if (configObj && configObj.apiKey && configObj.projectId) {
    localStorage.setItem("ml_firebase_custom_config", JSON.stringify(configObj));
    window.location.reload();
  }
};

export const clearFirebaseRuntimeConfig = () => {
  localStorage.removeItem("ml_firebase_custom_config");
  window.location.reload();
};

export const auth = authInstance;
export const db = dbInstance;

// Helper: Save Real Firebase Auth Token & Session to Storage
export const saveAuthTokenAndSession = async (user, rememberMe = true, customToken = null) => {
  if (!user) return null;
  try {
    let token = customToken;
    let expirationTime = Date.now() + 3600 * 1000;

    if (typeof user.getIdToken === "function") {
      token = await user.getIdToken();
      const tokenResult = await user.getIdTokenResult();
      if (tokenResult?.expirationTime) {
        expirationTime = new Date(tokenResult.expirationTime).getTime();
      }
    }

    const storage = rememberMe ? localStorage : sessionStorage;
    const oppositeStorage = rememberMe ? sessionStorage : localStorage;

    oppositeStorage.removeItem("ml_auth_token");
    oppositeStorage.removeItem("ml_admin_session");
    oppositeStorage.removeItem("user");

    const sessionData = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName || user.email?.split("@")[0] || "Admin",
      photoURL: user.photoURL || null,
      storageType: rememberMe ? "localStorage" : "sessionStorage",
      loginTime: new Date().toISOString()
    };

    const tokenData = {
      token: token,
      expirationTime: expirationTime,
      issuedAt: Date.now(),
      storageType: rememberMe ? "localStorage" : "sessionStorage"
    };

    // Store 'user' object as bytesplash-registration app format
    const userInfo = {
      emailId: user.email,
      accessToken: token,
      uid: user.uid,
      tokenCreatedAt: Date.now()
    };

    storage.setItem("ml_admin_session", JSON.stringify(sessionData));
    storage.setItem("ml_auth_token", JSON.stringify(tokenData));
    storage.setItem("user", JSON.stringify(userInfo));

    return { token, sessionData, tokenData, userInfo };
  } catch (err) {
    console.error("Error saving token/session to storage:", err);
    return null;
  }
};

// Helper: Clear Auth Token and User Session from Storage
export const clearAuthTokenAndSession = () => {
  localStorage.removeItem("ml_admin_session");
  localStorage.removeItem("ml_auth_token");
  localStorage.removeItem("user");
  sessionStorage.removeItem("ml_admin_session");
  sessionStorage.removeItem("ml_auth_token");
  sessionStorage.removeItem("user");
};

// Helper: Get Stored Session
export const getStoredSession = () => {
  const localSession = localStorage.getItem("ml_admin_session");
  if (localSession) {
    try { return JSON.parse(localSession); } catch (e) {}
  }
  const sessionSession = sessionStorage.getItem("ml_admin_session");
  if (sessionSession) {
    try { return JSON.parse(sessionSession); } catch (e) {}
  }
  const bytesplashUser = localStorage.getItem("user");
  if (bytesplashUser) {
    try {
      const parsed = JSON.parse(bytesplashUser);
      if (parsed.emailId || parsed.accessToken) {
        return {
          uid: parsed.uid || "bs_user",
          email: parsed.emailId,
          displayName: parsed.emailId?.split("@")[0] || "Admin",
          storageType: "localStorage"
        };
      }
    } catch (e) {}
  }
  return null;
};

// Helper: Get Stored Token Object
export const getStoredTokenObj = () => {
  const localToken = localStorage.getItem("ml_auth_token");
  if (localToken) {
    try { return JSON.parse(localToken); } catch (e) {}
  }
  const sessionToken = sessionStorage.getItem("ml_auth_token");
  if (sessionToken) {
    try { return JSON.parse(sessionToken); } catch (e) {}
  }
  const bytesplashUser = localStorage.getItem("user");
  if (bytesplashUser) {
    try {
      const parsed = JSON.parse(bytesplashUser);
      if (parsed.accessToken) {
        return {
          token: parsed.accessToken,
          issuedAt: parsed.tokenCreatedAt || Date.now(),
          storageType: "localStorage"
        };
      }
    } catch (e) {}
  }
  return null;
};

// Helper: Get Active Valid Auth Token String (Refreshes dynamically from Firebase Auth)
export const getAuthToken = async (forceRefresh = false) => {
  if (authInstance?.currentUser) {
    try {
      const freshToken = await authInstance.currentUser.getIdToken(forceRefresh);
      const stored = getStoredSession();
      const rememberMe = stored?.storageType !== "sessionStorage";
      await saveAuthTokenAndSession(authInstance.currentUser, rememberMe, freshToken);
      return freshToken;
    } catch (e) {
      console.warn("Failed to refresh Firebase token dynamically:", e);
    }
  }
  const tokenObj = getStoredTokenObj();
  return tokenObj?.token || null;
};

export const subscribeAuthState = (callback) => {
  if (authInstance) {
    const unsubToken = onIdTokenChanged(authInstance, async (user) => {
      if (user) {
        const stored = getStoredSession();
        const rememberMe = stored?.storageType !== "sessionStorage";
        await saveAuthTokenAndSession(user, rememberMe);
      }
    });

    const unsubAuth = onAuthStateChanged(authInstance, async (user) => {
      if (user) {
        const stored = getStoredSession();
        const rememberMe = stored?.storageType !== "sessionStorage";
        await saveAuthTokenAndSession(user, rememberMe);
      } else {
        clearAuthTokenAndSession();
      }
      callback(user);
    });

    return () => {
      unsubToken();
      unsubAuth();
    };
  }

  const stored = getStoredSession();
  callback(stored);
  return () => {};
};

export const loginWithEmail = async (email, password, rememberMe = true) => {
  if (!authInstance) {
    throw new Error("Firebase Auth is not initialized. Please configure VITE_FIREBASE_API_KEY and VITE_FIREBASE_PROJECT_ID in your .env file.");
  }
  const cleanEmail = (email || "").trim().toLowerCase();
  const cleanPassword = (password || "").trim();
  const persistenceMode = rememberMe ? browserLocalPersistence : browserSessionPersistence;
  await setPersistence(authInstance, persistenceMode);
  const cred = await signInWithEmailAndPassword(authInstance, cleanEmail, cleanPassword);
  await saveAuthTokenAndSession(cred.user, rememberMe);
  return cred.user;
};

export const signUpWithEmail = async (email, password, rememberMe = true) => {
  if (!authInstance) {
    throw new Error("Firebase Auth is not initialized. Please configure VITE_FIREBASE_API_KEY and VITE_FIREBASE_PROJECT_ID in your .env file.");
  }
  const cleanEmail = (email || "").trim().toLowerCase();
  const cleanPassword = (password || "").trim();
  const persistenceMode = rememberMe ? browserLocalPersistence : browserSessionPersistence;
  await setPersistence(authInstance, persistenceMode);
  const cred = await createUserWithEmailAndPassword(authInstance, cleanEmail, cleanPassword);
  await saveAuthTokenAndSession(cred.user, rememberMe);
  return cred.user;
};


export const loginWithGoogle = async (rememberMe = true) => {
  if (!authInstance) {
    throw new Error("Firebase Auth is not initialized. Please configure VITE_FIREBASE_API_KEY and VITE_FIREBASE_PROJECT_ID in your .env file.");
  }
  const persistenceMode = rememberMe ? browserLocalPersistence : browserSessionPersistence;
  await setPersistence(authInstance, persistenceMode);
  const cred = await signInWithPopup(authInstance, googleProvider);
  await saveAuthTokenAndSession(cred.user, rememberMe);
  return cred.user;
};

export const logoutUser = async () => {
  if (authInstance) {
    try {
      await signOut(authInstance);
    } catch (e) {
      console.error("Firebase SignOut error:", e);
    }
  }
  clearAuthTokenAndSession();
};

export const sendPasswordReset = async (email) => {
  if (!authInstance) {
    throw new Error("Firebase Auth is not initialized. Please configure VITE_FIREBASE_API_KEY and VITE_FIREBASE_PROJECT_ID in your .env file.");
  }
  await sendPasswordResetEmail(authInstance, email);
  return true;
};

export const getCurrentUser = () => {
  if (authInstance?.currentUser) {
    return authInstance.currentUser;
  }
  return getStoredSession();
};



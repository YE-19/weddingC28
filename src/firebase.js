import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import {
  initializeFirestore,
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBW7SHYShltemporG8JNr5p58R-G6iPilg",
  authDomain: "weddingc28.firebaseapp.com",
  projectId: "weddingc28",
  storageBucket: "weddingc28.firebasestorage.app",
  messagingSenderId: "310517145077",
  appId: "1:310517145077:web:a59acbcfd4b60b22dbd4bc",
  measurementId: "G-5LQB2CZR68"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

let db;
try {
  db = initializeFirestore(app, {
    experimentalAutoDetectLongPolling: true
  });
} catch {
  db = getFirestore(app);
}

let analytics = null;
if (typeof window !== "undefined") {
  isSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {});
}

export {
  db,
  analytics,
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp
};
export default app;

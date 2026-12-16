import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ??
    "AIzaSyBBvuEDv8kUsN0UhqUgSDh-Dz8SRD-OplQ",
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ??
    "classcatalogue.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? "classcatalogue",
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ??
    "classcatalogue.firebasestorage.app",
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? "104790697278",
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ??
    "1:104790697278:web:5c139e42a2d98bab8bb86f",
};

export const firebaseApp = initializeApp(firebaseConfig);

//Google sign in and the per-user Firestore profile document
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);

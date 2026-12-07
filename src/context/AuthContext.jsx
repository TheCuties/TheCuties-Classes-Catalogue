import { createContext, useContext, useEffect, useState } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { auth } from "../lib/firebase.js";
import { createUserDocument } from "../lib/userProfile.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initialising, setInitialising] = useState(true);
  const [error, setError] = useState("");

  // https://firebase.google.com/docs/auth/web/start#set_an_authentication_state_observer_and_get_user_data
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        setUser(user);
        setInitialising(false);
      },
      (error) => {
        console.error(error);
        setError(error.message);
        setInitialising(false);
      }
    );

    return unsubscribe;
  }, []);

  // https://firebase.google.com/docs/auth/web/google-signin#handle_the_sign-in_flow_with_the_firebase_sdk
  const signInWithGoogle = async () => {
    setError("");
    const provider = new GoogleAuthProvider();

    try {
      const result = await signInWithPopup(auth, provider);
      await createUserDocument(result.user);
    } catch (error) {
      // Closing the popup is not a failure worth showing to the user.
      if (error.code !== "auth/popup-closed-by-user") {
        console.error(error);
        setError(error.message);
      }
    }
  };

  // https://firebase.google.com/docs/auth/web/password-auth#sign_out
  const signOutUser = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error(error);
      setError(error.message);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, initialising, error, signInWithGoogle, signOutUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return context;
}

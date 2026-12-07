import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "./firebase.js";

// Creates users/{uid} the first time a user signs in and leaves it alone after
// https://firebase.google.com/docs/firestore/manage-data/add-data#set_a_document
export async function createUserDocument(user) {
  const userRef = doc(db, "users", user.uid);
  const userSnap = await getDoc(userRef);

  if (userSnap.exists()) {
    return false;
  }

  await setDoc(userRef, {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    createdAt: serverTimestamp(),
    favourites: [],
    addedCourses: {},
    reviews: [],
  });

  return true;
}

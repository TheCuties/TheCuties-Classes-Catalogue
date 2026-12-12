import {
  arrayRemove,
  arrayUnion,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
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

// favourites are stored on the user document as an array of course codes.
// favourites page reads these codes back and loads the courses with API:
// GET /courses/sublist?l=<codes>.

//returns the signed-in user's favourite course codes, or empty arary
export async function getFavouriteCodes(uid) {
  if (!uid) return [];

  const userSnap = await getDoc(doc(db, "users", uid));
  const favourites = userSnap.data()?.favourites;

  return Array.isArray(favourites) ? favourites : [];
}

// adds a course code to users/{uid}.favourites .
// setDoc with merge creates the document if it is missing.
// arrayUnion never duplicates a code.
export async function addFavouriteCode(uid, code) {
  await setDoc(
    doc(db, "users", uid),
    { favourites: arrayUnion(code) },
    { merge: true }
  );
}

//removes a course code from users/{uid}.favourites.
export async function removeFavouriteCode(uid, code) {
  await setDoc(
    doc(db, "users", uid),
    { favourites: arrayRemove(code) },
    { merge: true }
  );
}

//clears all favourite course codes from users/{uid}.favourites.
export async function clearFavouriteCodes(uid) {
  await setDoc(
    doc(db, "users", uid),
    { favourites: [] },
    { merge: true }
  );
}

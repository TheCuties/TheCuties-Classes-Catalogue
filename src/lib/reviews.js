import {
  addDoc,
  collection,
  onSnapshot,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { db } from "./firebase.js";

// Each doc's courseId + section (CRN, or null) say where it belongs.
export function subscribeToCourseReviews(courseId, onReviews) {
  const reviewsQuery = query(
    collection(db, "reviews"),
    where("courseId", "==", courseId)
  );

  return onSnapshot(
    reviewsQuery,
    { serverTimestampBehavior: "estimate" },
    (snapshot) => {
      const reviews = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          ...data,
          id: doc.id,
          tags: Array.isArray(data.tags) ? data.tags : [],
          date:
            data.date ??
            (data.createdAt?.toDate
              ? data.createdAt.toDate().toLocaleDateString()
              : ""),
        };
      });

      reviews.sort(
        (a, b) => (a.createdAt?.seconds ?? 0) - (b.createdAt?.seconds ?? 0)
      );
      onReviews(reviews);
    },
    (error) => {
      console.error("Failed to load reviews:", error);
      onReviews([]);
    }
  );
}

export async function addCourseReview(review) {
  return addDoc(collection(db, "reviews"), {
    ...review,
    createdAt: serverTimestamp(),
  });
}

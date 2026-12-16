
import { useEffect, useState } from "react";
import CourseCard from "../components/CourseCard";
import { useAuth } from "../context/AuthContext.jsx";
import { formatTimeRange } from "../utils/formatTime.js";
import { getAddedCourses, getFavouriteCodes } from "../lib/userProfile.js";

// Favourites page: queries the signed-in user's favourite course codes from 
// Firestore users/{uid}.favourites and loads just those courses
// from the API via GET /courses/sublist?l=<codes>. [we finally get to use this endpoint! :D ]
function FavouritesPage({ onToggleFavourite, onClearFavourites, onToggleAddedToTimetable }) {
  const { user, initialising, signInWithGoogle } = useAuth();

  // Courses loaded from /courses/sublist for this user's favourite codes
  const [favouriteCourses, setFavouriteCourses] = useState([]);

  // "loading" | "ok" | "error"
  const [loadStatus, setLoadStatus] = useState("loading");

  useEffect(() => {
    if (initialising) return;

    if (!user) {
      setFavouriteCourses([]);
      setLoadStatus("ok");
      return;
    }

    let cancelled = false;
    setLoadStatus("loading");

    Promise.all([getFavouriteCodes(user.uid), getAddedCourses(user.uid)])
      .then(([codes, addedCourses]) => {
        if (codes.length === 0) {
          if (!cancelled) {
            setFavouriteCourses([]);
            setLoadStatus("ok");
          }
          return null;
        }

        return fetch(
          `https://us-central1-classcatalogue.cloudfunctions.net/api/courses/sublist?l=${encodeURIComponent(codes.join(","))}`
        )
      .then((response) => {
            if (!response.ok) throw new Error(`HTTP Response: ${response.status}`);
            return response.json();
          })
          .then((data) => ({ data, addedCourses }));
      })
      .then((result) => {
        if (cancelled || !result) return;
        const { data, addedCourses } = result;

        setFavouriteCourses(
          data.map((course) => ({
            ...course,
            campus: course.sections?.[0]?.campus || "",
            instructor: course.sections?.[0]?.instructor || "",
            schedule: course.sections?.[0]?.schedule || [],
            time: formatTimeRange(course.sections?.[0]?.startTime, course.sections?.[0]?.endTime),
            isFavourite: true,
            isAdded: course.code in addedCourses,
            selectedSections: addedCourses[course.code]?.sections || {},
            room: course.sections?.[0]?.room || "",
            crn: course.sections?.[0]?.crn || "",
            type: course.sections?.[0]?.type || "",
            sectionNumber: course.sections?.[0]?.sectionNumber || "",
          }))
        );
        setLoadStatus("ok");
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("Failed to load favourite courses:", error);
        setLoadStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [user?.uid, initialising]);

  // Unfavouriting from this page removes the card immediately (the App
  // handler also removes the code from Firestore and unstar the course
  // in the main list).
  function handleToggleFavourite(id) {
    setFavouriteCourses((previous) =>
      previous.filter((course) => course.id !== id)
    );
    onToggleFavourite(id);
  }

  // The timetable button lives on App's course list; mirror the flip here
  // so this page's copy of the card stays in step.
  function handleToggleAddedToTimetable(id) {
    setFavouriteCourses((previous) =>
      previous.map((course) =>
        course.id === id ? { ...course, isAdded: !course.isAdded } : course
      )
    );
    onToggleAddedToTimetable(id);
  }

  function clearAllFavourites() {
    setFavouriteCourses([]);
    onClearFavourites();
  }

  return (
    <div className="mx-auto max-w-[125rem] space-y-8">

      {/* Page heading */}
      <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-secondary">
              Your Personal Collection
            </p>

            <h1 className="mt-2 text-3xl font-bold text-secondary">
              Favourite Courses
            </h1>

            <p className="mt-2 text-base-content/70">
              {favouriteCourses.length} course
              {favouriteCourses.length === 1 ? "" : "s"} favourited
            </p>
          </div>

          {favouriteCourses.length > 0 && (
            <button
              type="button"
              className="btn btn-outline btn-error"
              onClick={clearAllFavourites}
            >
              Remove All Favourites
            </button>
          )}

        </div>
      </section>

      {/* Favourite courses */}
      {initialising || loadStatus === "loading" ? (
        <section className="rounded-2xl border border-base-300 bg-white px-6 py-16 text-center shadow-sm">
          <p className="text-base-content/70">Loading favourite courses...</p>
        </section>
      ) : loadStatus === "error" ? (
        <section className="rounded-2xl border border-base-300 bg-white px-6 py-16 text-center shadow-sm">
          <h2 className="text-2xl font-bold text-secondary">
            Could Not Load Favourite Courses
          </h2>

          <p className="mt-2 text-base-content/60">
            Something went wrong while loading your favourites. Please try again.
          </p>
        </section>
      ) : !user ? (
        <section className="rounded-2xl border border-base-300 bg-white px-6 py-16 text-center shadow-sm">
          <h2 className="text-2xl font-bold text-secondary">
            Sign In to See Your Favourites
          </h2>

          <p className="mt-2 text-base-content/60">
            Favourite courses are saved to your account. Sign in, then star a
            course to save it here.
          </p>

          <button
            type="button"
            className="btn btn-primary mt-4"
            onClick={signInWithGoogle}
          >
            Sign in with Google
          </button>
        </section>
      ) : favouriteCourses.length === 0 ? (
        <section className="rounded-2xl border border-base-300 bg-white px-6 py-16 text-center shadow-sm">
          <div className="mb-4 text-5xl text-amber-400" aria-hidden="true">
            ☆
          </div>

          <h2 className="text-2xl font-bold text-secondary">
            No Favourite Courses Yet
          </h2>

          <p className="mt-2 text-base-content/60">
            Browse the courses page and select the star on a course to save it here.
          </p>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 min-[2200px]:grid-cols-6!">
          {favouriteCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onToggleFavourite={handleToggleFavourite}
              onToggleAddedToTimetable={handleToggleAddedToTimetable}
            />
          ))}
        </div>
      )}

    </div>
  );
}

export default FavouritesPage;

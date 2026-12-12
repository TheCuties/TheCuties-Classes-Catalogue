
import { useState, useEffect, useRef } from 'react';
import { Routes, Route } from 'react-router-dom';

import Navbar from './components/Navbar.jsx';
import CoursesPage from './pages/CoursesPage.jsx';
import FavouritesPage from './pages/FavouritesPage.jsx';
import TimetablePage from './pages/TimetablePage.jsx';
import ReviewPage from "./pages/ReviewPage.jsx";
import CourseDetailPage from './pages/CourseDetailPage.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { formatTimeRange } from './utils/formatTime.js';
import {
  addFavouriteCode,
  clearFavouriteCodes,
  getFavouriteCodes,
  removeFavouriteCode,
} from './lib/userProfile.js';

export default function App() {

  const { user, signInWithGoogle } = useAuth();

  // Storing the list of courses that comes from the API
  const [courses, setCourses] = useState([]);

  // Storing the list of favourite course codes that comes from Firestore
  const [favouriteCodes, setFavouriteCodes] = useState([]);
  const favouriteCodesRef = useRef([]);

  // Tracking whether we are still waiting for the API response
  const [loadStatus, setLoadStatus] = useState('loading');

  // useEffect runs this when the component loads
  useEffect(() => {
    setLoadStatus('loading');

    const controller = new AbortController();

    // Calling our Cloud Function API
    fetch(
      "https://us-central1-classcatalogue.cloudfunctions.net/api/courses",
      { signal: controller.signal }
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP Response: ${response.status}`);
        }

        return response.json();
      })
      .then((data) => {

        const added = JSON.parse(localStorage.getItem("added")) || [];

        // Chosen section for each type, per course: { courseId: { Lecture: crn, Tutorial: crn } }
        const savedSelections = JSON.parse(localStorage.getItem("selectedSections")) || {};

        // Mapping API data into the structure used throughout the app
        const mappedCourses = data.map((course) => ({
          ...course,
          campus: course.sections?.[0]?.campus || "",
          instructor: course.sections?.[0]?.instructor || "",
          schedule: course.sections?.[0]?.schedule || [],
          time: formatTimeRange(course.sections?.[0]?.startTime, course.sections?.[0]?.endTime),
          isFavourite: favouriteCodesRef.current.includes(course.code),
          isAdded: added.includes(course.id),
          selectedSections: savedSelections[course.id] || {},
          room: course.sections?.[0]?.room || "",
          crn: course.sections?.[0]?.crn || "",
          type: course.sections?.[0]?.type || "",
          sectionNumber: course.sections?.[0]?.sectionNumber || "",
        }));

        // This puts the data into state
        setCourses(mappedCourses);

        // Once we are done loading
        setLoadStatus('ok');
      })
      .catch((error) => {
        if (error.name === 'AbortError') {
          return;
        }

        console.error("Failed to load courses:", error);
        setLoadStatus('error');
      });

    // Cancel the request if the component unmounts
    return () => controller.abort();

  }, []); // An empty array = only runs once in useEffect

  // Query the signed-in user's favourite course codes from Firestore
  // (users/{uid}.favourites) whenever the signed-in user changes.
  useEffect(() => {
    if (!user?.uid) {
      setFavouriteCodes([]);
      return;
    }

    let cancelled = false;

    getFavouriteCodes(user.uid)
      .then((codes) => {
        if (!cancelled) setFavouriteCodes(codes);
      })
      .catch((error) => {
        if (!cancelled) {
          console.error("Failed to load favourite courses:", error);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  // Keep every course's star in sync with the favourite codes
  useEffect(() => {
    favouriteCodesRef.current = favouriteCodes;
    setCourses((previousCourses) =>
      previousCourses.map((course) => ({
        ...course,
        isFavourite: favouriteCodes.includes(course.code),
      }))
    );
  }, [favouriteCodes]);

  // Toggles a course in/out of the signed-in user's favourites using course code.
  const toggleFavourite = (id) => {
    const course = courses.find((c) => c.id === id);
    if (!course?.code) return;

    if (!user) {
      signInWithGoogle();
      return;
    }

    const code = course.code;
    const wasFavourite = course.isFavourite;

    // Optimistic update, reverted if the Firestore write fails.
    setFavouriteCodes((previous) =>
      wasFavourite
        ? previous.filter((c) => c !== code)
        : [...previous, code]
    );
    setCourses((previousCourses) =>
      previousCourses.map((c) =>
        c.id === id ? { ...c, isFavourite: !wasFavourite } : c
      )
    );

    const persist = wasFavourite
      ? removeFavouriteCode(user.uid, code)
      : addFavouriteCode(user.uid, code);

    persist.catch((error) => {
      console.error("Failed to save favourite course:", error);
      setFavouriteCodes((previous) =>
        wasFavourite
          ? [...previous, code]
          : previous.filter((c) => c !== code)
      );
      setCourses((previousCourses) =>
        previousCourses.map((c) =>
          c.id === id ? { ...c, isFavourite: wasFavourite } : c
        )
      );
    });
  };

  // Removes every favourite from the signed-in user's Firestore document.
  const clearFavourites = () => {
    if (!user) return;

    const previousCodes = favouriteCodes;

    setFavouriteCodes([]);
    setCourses((previousCourses) =>
      previousCourses.map((c) => ({ ...c, isFavourite: false }))
    );

    clearFavouriteCodes(user.uid).catch((error) => {
      console.error("Failed to clear favourite courses:", error);
      setFavouriteCodes(previousCodes);
    });
  };

  const toggleAddedToTimetable = (id) => {
    setCourses((previousCourses) => {

      const updated = previousCourses.map((course) =>
        // Find the course that was clicked
        course.id === id
          // Change its added status
          ? { ...course, isAdded: !course.isAdded }
          // Leave all other courses unchanged
          : course
      );

      // Only keeping the IDs of added courses
      const addedIds = updated
        .filter((course) => course.isAdded)
        .map((course) => course.id);

      // Save added IDs to localStorage
      localStorage.setItem("added", JSON.stringify(addedIds));

      return updated;
    });
  };

  // Choosing a section (e.g. Lecture 002) for a course and saving it to localStorage
  const selectSection = (courseId, type, crn) => {
    setCourses((previousCourses) => {

      const updated = previousCourses.map((course) =>
        course.id === courseId
          ? { ...course, selectedSections: { ...course.selectedSections, [type]: crn } }
          : course
      );

      // Only save courses that have a choice, as { courseId: { type: crn } }
      const selections = {};
      updated.forEach((course) => {
        if (Object.keys(course.selectedSections).length > 0) {
          selections[course.id] = course.selectedSections;
        }
      });
      localStorage.setItem("selectedSections", JSON.stringify(selections));

      return updated;
    });
  };

  // Loading saved timetables
  const loadTimetable = (loadedCourses) => {
    const loadedById = new Map(loadedCourses.map((c) => [c.id, c]));

    setCourses((previousCourses) => {
      const updated = previousCourses.map((course) => {
        const savedCourse = loadedById.get(course.id);

        if (savedCourse) {
          return {
            ...savedCourse,
            isAdded: true,
          };
        }

        return { ...course, isAdded: false };
      });

      const addedIds = updated
        .filter((course) => course.isAdded)
        .map((course) => course.id);

      localStorage.setItem("added", JSON.stringify(addedIds));

      return updated;
    });
  };

  // Showing a loading message while the API is being fetched
  // p-6 means 24px
  if (loadStatus === 'loading') {
    return <p className="p-6">Loading Courses...</p>;
  }

  // Showing an error message if the API request fails
  if (loadStatus === 'error') {
    return <p className="p-6">Could not load courses.</p>;
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-base-200 px-4 py-8 sm:px-6 lg:px-8">
        <Routes>
          <Route
            path="/"
            element={
              <CoursesPage
                courses={courses}
                onToggleFavourite={toggleFavourite}
                onToggleAddedToTimetable={toggleAddedToTimetable}
              />
            }
          />

          <Route
            path="/courses/:courseCode"
            element={
              <CourseDetailPage
                courses={courses}
                onToggleFavourite={toggleFavourite}
                onToggleAddedToTimetable={toggleAddedToTimetable}
                onSelectSection={selectSection}
              />
            }
          />

          {/* Favourites page */}
          <Route
            path="/favourites"
            element={
              <FavouritesPage
                onToggleFavourite={toggleFavourite}
                onClearFavourites={clearFavourites}
                onToggleAddedToTimetable={toggleAddedToTimetable}
              />
            }
          />

          <Route
            path="/timetable"
            element={
              <TimetablePage
                courses={courses}
                onToggleFavourite={toggleFavourite}
                onToggleAddedToTimetable={toggleAddedToTimetable}
                onSelectSection={selectSection}
                onLoadTimetable={loadTimetable}
              />}
          />

          {/* Reviews page */}
          <Route
            path="/reviews/:id"
            element={<ReviewPage courses={courses} />}
          />
        </Routes>
      </main>
    </>
  );
}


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
  getAddedCourses,
  removeAddedCourse,
  removeFavouriteCode,
  setAddedCourse,
  setAddedCourses,
} from './lib/userProfile.js';

export default function App() {

  const { user, signInWithGoogle } = useAuth();

  // Storing the list of courses that comes from the API
  const [courses, setCourses] = useState([]);

  // Storing the list of favourite course codes that comes from Firestore
  const [favouriteCodes, setFavouriteCodes] = useState([]);
  const favouriteCodesRef = useRef([]);

  // addedCourses from Firestore: { code: { sections: { Lecture: crn } } }
  const [addedCoursesMap, setAddedCoursesMap] = useState({});
  const addedCoursesRef = useRef({});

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

        // Mapping API data into the structure used throughout the app
        const mappedCourses = data.map((course) => ({
          ...course,
          campus: course.sections?.[0]?.campus || "",
          instructor: course.sections?.[0]?.instructor || "",
          schedule: course.sections?.[0]?.schedule || [],
          time: formatTimeRange(course.sections?.[0]?.startTime, course.sections?.[0]?.endTime),
          isFavourite: favouriteCodesRef.current.includes(course.code),
          isAdded: course.code in addedCoursesRef.current,
          selectedSections: addedCoursesRef.current[course.code]?.sections || {},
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

  // Query addedCourses when the signed-in user changes.
  useEffect(() => {
    if (!user?.uid) {
      setAddedCoursesMap({});
      return;
    }

    let cancelled = false;

    getAddedCourses(user.uid)
      .then((added) => {
        if (!cancelled) setAddedCoursesMap(added);
      })
      .catch((error) => {
        if (!cancelled) {
          console.error("Failed to load added courses:", error);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  // Sync isAdded/selectedSections from addedCourses.
  useEffect(() => {
    addedCoursesRef.current = addedCoursesMap;
    setCourses((previousCourses) =>
      previousCourses.map((course) => ({
        ...course,
        isAdded: course.code in addedCoursesMap,
        selectedSections:
          addedCoursesMap[course.code]?.sections || course.selectedSections,
      }))
    );
  }, [addedCoursesMap]);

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

  // Toggle a course in/out of addedCourses in Firestore.
  const toggleAddedToTimetable = (id) => {
    const course = courses.find((c) => c.id === id);
    if (!course?.code) return;

    if (!user) {
      signInWithGoogle();
      return;
    }

    const code = course.code;
    const wasAdded = course.isAdded;

    // Optimistic update, reverted if the Firestore write fails. (IT BETTER NOT!!!!)
    setAddedCoursesMap((previous) => {
      const next = { ...previous };
      if (wasAdded) delete next[code];
      else next[code] = { sections: course.selectedSections || {} };
      return next;
    });
    setCourses((previousCourses) =>
      previousCourses.map((c) =>
        c.id === id ? { ...c, isAdded: !wasAdded } : c
      )
    );

    const persist = wasAdded
      ? removeAddedCourse(user.uid, code)
      : setAddedCourse(user.uid, code, course.selectedSections || {});

    persist.catch((error) => {
      console.error("Failed to save added course:", error);
      setAddedCoursesMap((previous) => {
        const next = { ...previous };
        if (wasAdded) next[code] = { sections: course.selectedSections || {} };
        else delete next[code];
        return next;
      });
      setCourses((previousCourses) =>
        previousCourses.map((c) =>
          c.id === id ? { ...c, isAdded: wasAdded } : c
        )
      );
    });
  };

  // Save the pick to Firestore if the course is on the timetable.
  const selectSection = (courseId, type, crn) => {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return;

    const previousSections = course.selectedSections || {};
    const nextSections = { ...previousSections, [type]: crn };

    setCourses((previousCourses) =>
      previousCourses.map((c) =>
        c.id === courseId ? { ...c, selectedSections: nextSections } : c
      )
    );

    if (!course.isAdded || !user) return;

    const code = course.code;
    setAddedCoursesMap((previous) =>
      previous[code]
        ? { ...previous, [code]: { sections: nextSections } }
        : previous
    );

    setAddedCourse(user.uid, code, nextSections).catch((error) => {
      console.error("Failed to save section choice:", error);
      setCourses((previousCourses) =>
        previousCourses.map((c) =>
          c.id === courseId ? { ...c, selectedSections: previousSections } : c
        )
      );
      setAddedCoursesMap((previous) =>
        previous[code]
          ? { ...previous, [code]: { sections: previousSections } }
          : previous
      );
    });
  };

  // Loading saved timetables
  const loadTimetable = (savedAddedCourses) => {
    if (!user) {
      signInWithGoogle();
      return;
    }

    const previousAdded = addedCoursesMap;

    const updated = courses.map((course) =>
      course.code in savedAddedCourses
        ? {
            ...course,
            isAdded: true,
            selectedSections: savedAddedCourses[course.code].sections || {},
          }
        : { ...course, isAdded: false }
    );

    const nextAdded = Object.fromEntries(
      updated
        .filter((course) => course.isAdded)
        .map((course) => [
          course.code,
          { sections: course.selectedSections || {} },
        ])
    );

    setAddedCoursesMap(nextAdded);
    setCourses(updated);

    setAddedCourses(user.uid, nextAdded).catch((error) => {
      console.error("Failed to load timetable:", error);
      setAddedCoursesMap(previousAdded);
      setCourses((previousCourses) =>
        previousCourses.map((course) => ({
          ...course,
          isAdded: course.code in previousAdded,
          selectedSections:
            previousAdded[course.code]?.sections || course.selectedSections,
        }))
      );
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

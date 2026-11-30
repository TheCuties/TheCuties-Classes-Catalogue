// Import the components used to display the course cards, search bar, and filters.
import { useState } from "react";
import CourseCard from "../components/CourseCard";
import SearchBar from "../components/SearchBar";
import CourseFilters from "../components/CourseFilters";

// Receives the list of courses and the function used to add or remove favourites.
function CoursesPage({ courses, onToggleFavourite, onToggleAddedToTimetable }) {

  //text typed in the search bar
  const [query, setQuery] = useState("");

  //filter level and term
  const [level, setLevel] = useState("Any level");
  const [term, setTerm] = useState("Any term");

  //codes ignore spaces, names don't; both ignore case
  const search = query.trim().toLowerCase();
  const compactSearch = search.replace(/\s+/g, "");

  //all three narrow the same list
  const filteredCourses = courses.filter((course) => {

    if (term !== "Any term" && course.semester !== term) {
      return false;
    }

    //"200-level" -> 2
    if (level !== "Any level" && String(course.year) !== level.charAt(0)) {
      return false;
    }

    if (!search) {
      return true;
    }

    //code or title match
    return (
      course.code.toLowerCase().replace(/\s+/g, "").includes(compactSearch) ||
      course.name.toLowerCase().includes(search)
    );
  });

  return (
    <div className="mx-auto max-w-[125rem] space-y-8">

      {/* Page heading */}
      {/* Introduces the course catalogue and explains what users can do on this page. */}
      <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
        <div className="space-y-2">

          {/* Small heading displayed above the main page title. */}
          <p className="text-sm font-semibold uppercase tracking-wider text-secondary">
            The Cuties' Course Catalogue
          </p>

          {/* Main title of the page. */}
          <h1 className="text-3xl font-bold text-secondary sm:text-4xl">
            Explore Courses
          </h1>

          {/* Short description explaining the purpose of the catalogue. */}
          <p className="max-w-2xl text-base-content/70">
            Find courses, explore course details, and plan your university schedule.
          </p>
        </div>

        {/* Displays the total number of courses currently available. */}
        <div className="mt-6 flex flex-wrap gap-2">
          <span className="badge badge-primary badge-lg">
            {courses.length} courses available
          </span>
        </div>
      </section>

      {/* Search and filters */}
      {/* Provides the area where users can search for courses and narrow down results. */}
      <section className="rounded-2xl border border-base-300 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4">

          {/* Heading and description for the search area. */}
          <h2 className="text-xl font-bold text-secondary">
            Find a Course
          </h2>

          <p className="mt-1 text-sm text-base-content/60">
            Search and narrow down the available courses.
          </p>
        </div>

        {/* Groups the search bar, filters, and Search button together. */}
        <div
          role="search"
          className="flex flex-col gap-3 lg:flex-row lg:items-center"
        >
          {/* Component where users can enter a course code or title. */}
          <SearchBar value={query} onChange={setQuery} />

          {/* Component containing the course filter options. */}
          <CourseFilters
            level={level}
            term={term}
            onLevelChange={setLevel}
            onTermChange={setTerm}
          />

          {/* Search button displayed beside the search bar and filters. */}
          <button type="button" className="btn btn-primary">
            Search
          </button>
        </div>
      </section>

      {/* Course results */}
      {/* Displays all the courses passed into this page. */}
      <section>
        <div className="mb-5 flex items-center justify-between">

          {/* Heading for the list of available courses. */}
          <h2 className="text-2xl font-bold text-secondary">
            Available Courses
          </h2>

          {/* Displays how many courses are currently in the list. */}
          <span className="text-sm text-base-content/60">
            {filteredCourses.length} results
          </span>
        </div>

        {/* Check whether there are any courses to display. */}
        {courses.length === 0 ? (

          // If the course list is empty, display a message instead of course cards.
          <div className="rounded-2xl border border-base-300 bg-white p-10 text-center">
            <h3 className="text-xl font-semibold">
              No courses available
            </h3>

            <p className="mt-2 text-base-content/60">
              There are currently no courses to display.
            </p>
          </div>

        ) : (

          // If courses are available, display them in a responsive grid.
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 min-[2200px]:grid-cols-6!">

            {/* map() loops through the courses array and creates one CourseCard for each course. */}
            {filteredCourses.map((course) => (
              <CourseCard
                key={course.id} // Gives each card a unique key so React can track it.
                course={course} // Passes the current course's information to CourseCard.
                onToggleFavourite={onToggleFavourite} // Passes the favourite function to the card.
                onToggleAddedToTimetable={onToggleAddedToTimetable} // Passes the add-to-schedule function to the card.
              />
            ))}
          </div>
        )}
      </section>

    </div>
  );
}

export default CoursesPage;
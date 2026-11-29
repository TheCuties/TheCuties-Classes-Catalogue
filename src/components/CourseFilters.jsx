// List of available course level options for the level dropdown
const LEVEL_OPTIONS = [
  "Any level",
  "100-level",
  "200-level",
  "300-level",
  "400-level",
];

// List of available terms
const TERM_OPTIONS = [
  "Any term",
  "Fall 2026",
  "Winter 2027",
];

// Component that displays the dropdown filters for course level and term
function CourseFilters() {
  return (
    // Places both dropdowns beside each other on larger screens
    // and stacks them vertically on smaller screens
    <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">

      {/* Course level dropdown */}
      <select
        className="select select-bordered w-full bg-base-100 sm:w-40"
        defaultValue="Any level"
        aria-label="Course level"
      >
        {/* Loops through LEVEL_OPTIONS to create an option for each course level */}
        {LEVEL_OPTIONS.map((level) => (
          <option key={level} value={level}>
            {level}
          </option>
        ))}
      </select>

      {/* Term dropdown */}
      <select
        className="select select-bordered w-full bg-base-100 sm:w-40"
        defaultValue="Fall 2026"
        aria-label="Term"
      >
        {/* Loops through TERM_OPTIONS to create an option for each academic term */}
        {TERM_OPTIONS.map((term) => (
          <option key={term} value={term}>
            {term}
          </option>
        ))}
      </select>

    </div>
  );
}

// Makes CourseFilters available to other components, such as CoursesPage
export default CourseFilters;
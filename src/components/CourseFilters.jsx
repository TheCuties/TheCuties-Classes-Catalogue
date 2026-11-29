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

//the 2 filter dropdowns.  chosen values live in CoursesPage
function CourseFilters({ level, term, onLevelChange, onTermChange }) {
  return (
    // Places both dropdowns beside each other on larger screens
    // and stacks them vertically on smaller screens
    <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">

      {/* Course level dropdown */}
      <select
        className="select select-bordered w-full bg-base-100 sm:w-40"
        value={level}
        onChange={(event) => onLevelChange(event.target.value)}
        aria-label="Course level"
      >
        {/* Loops through LEVEL_OPTIONS to create an option for each course level */}
        {LEVEL_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>

      {/* Term dropdown */}
      <select
        className="select select-bordered w-full bg-base-100 sm:w-40"
        value={term}
        onChange={(event) => onTermChange(event.target.value)}
        aria-label="Term"
      >
        {/* Loops through TERM_OPTIONS to create an option for each academic term */}
        {TERM_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>

    </div>
  );
}

// Makes CourseFilters available to other components, such as CoursesPage
export default CourseFilters;
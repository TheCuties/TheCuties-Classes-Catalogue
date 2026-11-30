function SearchBar({ value, onChange }) {
  return (
    // The label groups the search icon and input together
    // DaisyUI classes style the input and make it expand to fill available space
    <label className="input input-bordered flex w-full flex-1 items-center gap-3 bg-base-100 focus-within:outline-primary">

      {/* Search icon */}
      {/* Drawing the magnifying glass beside the search input */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-5 w-5 text-base-content/50"
        aria-hidden="true"
      >
        {/* Drawing the circular part of the magnifying glass */}
        <circle cx="11" cy="11" r="7" />

        {/* Drawing the handle of the magnifying glass */}
        <path d="m20 20-4-4" />
      </svg>

      {/* Search input where users can type a course code or course title */}
      <input
        type="search"
        className="grow"
        placeholder="Search by course code or title"
        aria-label="Search by course code or title"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

// Making SearchBar available to other components, such as CoursesPage
export default SearchBar;
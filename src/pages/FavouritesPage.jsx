
import CourseCard from "../components/CourseCard";

function FavouritesPage({ courses, onToggleFavourite, onToggleAddedToTimetable }) {
  const favouriteCourses = courses.filter(
    (course) => course.isFavourite
  );

  function clearAllFavourites() {
    favouriteCourses.forEach((course) => {
      onToggleFavourite(course.id);
    });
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
      {favouriteCourses.length === 0 ? (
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
              onToggleFavourite={onToggleFavourite}
              onToggleAddedToTimetable={onToggleAddedToTimetable}
            />
          ))}
        </div>
      )}

    </div>
  );
}

export default FavouritesPage;

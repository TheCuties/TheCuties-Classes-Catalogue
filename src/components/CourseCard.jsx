
import { Link, useNavigate } from "react-router-dom";
import { toCourseSlug } from "../utils/courseSlug.js";
import { formatTimeRange } from "../utils/formatTime.js";

function CourseCard({ course, onToggleFavourite, onToggleAddedToTimetable }) {

  const navigate = useNavigate();
  const courseUrl = `/courses/${toCourseSlug(course.code)}`;

  //clicking the card opens the course, unless the click was on the star or the schedule button
  function handleCardClick(event) {
    if (event.target.closest("a, button")) return;
    navigate(courseUrl);
  }

  const campuses = course.sections
    ? [...new Set(course.sections.map((section) => section.campus))]
    : [];

  const campusLabel = campuses
    .map((campus) => {
      if (campus?.includes("North")) return "North Campus";
      if (campus?.includes("Downtown")) return "Downtown Campus";
      return campus;
    })
    .filter(Boolean)
    .join(", ");

  const firstSection = course.sections?.[0];

  return (
    <article
      onClick={handleCardClick}
      className="card h-full cursor-pointer border border-base-300 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
    >

      <div className="card-body gap-4">

        {/* Course code and favourite button */}
        <div className="flex items-center justify-between">
          <span className="badge badge-primary badge-lg font-semibold">
            {course.code}
          </span>

          <button
            type="button"
            onClick={() => onToggleFavourite(course.id)}
            aria-label={
              course.isFavourite
                ? "Remove from favourites"
                : "Add to favourites"
            }
            aria-pressed={course.isFavourite}
            className="btn btn-circle btn-ghost text-2xl text-amber-500 hover:bg-orange-50"
          >
            {course.isFavourite ? "★" : "☆"}
          </button>
        </div>

        {/* Course name and department */}
        <div className="space-y-2">
          <h2 className="card-title text-2xl leading-snug text-secondary">
            <Link
              to={courseUrl}
              className="hover:text-amber-700"
            >
              {course.name}
            </Link>
          </h2>

          <p className="text-base font-medium text-base-content/60">
            {course.department}
          </p>
        </div>

        {/* Course description */}
        <p className="text-base leading-relaxed text-base-content/80">
          {course.description}
        </p>

        <div className="divider my-0" />

        {/* General course information */}
        <div className="grid grid-cols-2 gap-4 text-lg">
          <div>
            <p className="font-semibold text-secondary">Instructor</p>
            <p className="mt-1">{firstSection?.instructor || "—"}</p>
          </div>

          <div>
            <p className="font-semibold text-secondary">Credits</p>
            <p className="mt-1">{course.credits ?? "—"}</p>
          </div>

          <div>
            <p className="font-semibold text-secondary">Year</p>
            <p className="mt-1">
              {course.year ? `Year ${course.year}` : "—"}
            </p>
          </div>

          <div>
            <p className="font-semibold text-secondary">Semester</p>
            <p className="mt-1">{course.semester || "—"}</p>
          </div>
        </div>

        <div className="divider my-0" />

        {/* Schedule information */}
        <div className="grid grid-cols-2 gap-4 text-lg">
          <div>
            <p className="font-semibold text-secondary">Schedule</p>
            <p className="mt-1">
              {firstSection?.schedule?.join(", ") || "—"}
            </p>
          </div>

          <div>
            <p className="font-semibold text-secondary">Time</p>
            <p className="mt-1">
              {firstSection
                ? formatTimeRange(
                    firstSection.startTime,
                    firstSection.endTime
                  )
                : "—"}
            </p>
          </div>

          <div>
            <p className="font-semibold text-secondary">Room</p>
            <p className="mt-1">{firstSection?.room || "—"}</p>
          </div>

          <div>
            <p className="font-semibold text-secondary">Campus</p>
            <p className="mt-1">{campusLabel || "—"}</p>
          </div>
        </div>

        {/* Reviews + add to schedule */}
        <div className="card-actions mt-auto pt-2 gap-2">
          <Link
            to={`/reviews/${course.id}`}
            className="btn btn-outline btn-primary flex-1"
          >
            View Reviews
          </Link>
          <button
            type="button"
            onClick={() => onToggleAddedToTimetable(course.id)}
            aria-pressed={course.isAdded}
            className={
              course.isAdded
                ? "btn btn-primary flex-1"
                : "btn btn-outline btn-primary flex-1"
            }
          >
            {course.isAdded ? "Remove from Schedule" : "Add to Schedule"}
          </button>
        </div>

      </div>
    </article>
  );
}

export default CourseCard;

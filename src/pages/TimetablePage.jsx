import React, { useMemo, useState, useEffect } from "react";
import { formatTime } from "../utils/formatTime.js";
import {
  START_OF_DAY,
  WORKING_HOURS,
  createScheduleBlocks,
  getScheduleConflicts,
} from "../utils/scheduleBlocks.js";
import CourseDetails from "../components/CourseDetails.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import {
  getSavedTimetables,
  setSavedTimetables as saveSavedTimetables,
} from "../lib/userProfile.js";

function CourseModal({ course, onClose, onToggleFavourite, onToggleAddedToTimetable, onSelectSection }) {
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!course) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${course.code} details`}
    >
      <div
        className="bg-base-100 max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-end mb-2">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close course details"
            className="btn btn-sm btn-circle btn-ghost"
          >
            ✕
          </button>
        </div>

        <CourseDetails
          course={course}
          onToggleFavourite={onToggleFavourite}
          onToggleAddedToTimetable={(id) => {
            onToggleAddedToTimetable(id);
            onClose();
          }}
          onSelectSection={onSelectSection}
        />
      </div>
    </div>
  );
}

function ScheduleBlock({ block, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(block.courseId)}
      className="absolute text-left cursor-pointer pointer-events-auto border p-2 overflow-hidden flex flex-col justify-between shadow-sm transition-transform hover:scale-[1.01] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary"
      style={block.style}
    >
      <div className="w-full">
        <div className={`text-xs font-bold ${(block.endHour - block.startHour) < 1 ? "truncate" : "line-clamp-2"}`}>
          {block.courseCode} {block.type}
        </div>
        <div className={`text-[11px] font-medium leading-tight opacity-90 ${(block.endHour - block.startHour) < 1 ? "truncate" : "line-clamp-2"}`}>
          { block.courseName }
        </div>
      </div>
      <div className="w-full text-[10px] flex justify-between items-center mt-1 opacity-80">
        <span className="truncate mr-1">{block.room}</span>
        <span className="shrink-0 font-medium">{formatTime(block.startTime)}</span>
      </div>
    </button>
  );
}

function ConflictBanner({ conflicts, onSelectCourse }) {
  if (conflicts.length === 0) return null;

  return (
    <div
      role="alert"
      className="bg-red-50 border border-red-400 text-red-950 px-4 py-3 shadow-sm"
    >
      <div className="font-semibold text-sm flex items-center gap-2">
        <span>
          {conflicts.length === 1
            ? "1 Time Conflict Detected"
            : `${conflicts.length} Time Conflicts Detected`}
        </span>
      </div>

      <ul className="mt-1.5 text-xs space-y-1 list-disc list-inside text-red-900">
        {conflicts.map((conflict) => (
          <li key={conflict.id}>
            <span className="font-semibold">{conflict.day}:</span>{" "}
            {conflict.blocks.map((block, index) => (
              <React.Fragment key={block.id}>
                {index > 0 && " overlaps with "}
                <button
                  type="button"
                  onClick={() => onSelectCourse(block.courseId)}
                  className="underline font-medium hover:text-red-700 cursor-pointer"
                >
                  {block.courseCode} ({block.type}, {formatTime(block.startTime)})
                </button>
              </React.Fragment>
            ))}
          </li>
        ))}
      </ul>
    </div>
  );
}

function TimetablePage({
  courses,
  onToggleFavourite,
  onToggleAddedToTimetable,
  onSelectSection,
  onLoadTimetable,
}) {
  const SEMESTERS = ["Fall 2026", "Winter 2027"];
  const DAYS_OF_WEEK = ["Sun", "Mon", "Tues", "Wed", "Thurs", "Fri", "Sat"];

  const hours = Array.from(
    { length: WORKING_HOURS },
    (_, i) => `${i + START_OF_DAY}:00 - ${i + START_OF_DAY + 1}:00`
  );

  const { user, initialising } = useAuth();

  const [selectedCourseId, setSelectedCourseId] = useState(null);

  const [savedTimetables, setSavedTimetables] = useState([]);

  const [isNaming, setIsNaming] = useState(false);

  const [draftName, setDraftName] = useState("");

  const [selectedSemester, setSelectedSemester] = useState(SEMESTERS[0]);

  const addedCourses = useMemo(
    () => courses.filter((course) => course.isAdded),
    [courses]
  );

  const scheduleBlocks = useMemo(
    () => createScheduleBlocks(addedCourses, selectedSemester),
    [addedCourses, selectedSemester]
  );

  const conflicts = useMemo(
    () => getScheduleConflicts(scheduleBlocks),
    [scheduleBlocks]
  );

  const selectedCourse = useMemo(
    () => courses.find((course) => course.id === selectedCourseId) || null,
    [courses, selectedCourseId]
  );

  // Load saved timetables for the signed-in user.
  useEffect(() => {
    if (initialising) return;

    if (!user) {
      setSavedTimetables([]);
      return;
    }

    let cancelled = false;

    getSavedTimetables(user.uid)
      .then((saved) => {
        if (!cancelled) setSavedTimetables(saved);
      })
      .catch((error) => {
        if (!cancelled) console.error("Failed to load saved timetables:", error);
      });

    return () => {
      cancelled = true;
    };
  }, [user?.uid, initialising]);

  const canSave = scheduleBlocks.length > 0 && conflicts.length === 0;

  function persistSavedTimetables(next) {
    if (!user) return;
    saveSavedTimetables(user.uid, next).catch((error) => {
      console.error("Failed to save timetable:", error);
      setSavedTimetables(savedTimetables);
    });
  }

  function handleSave(e) {
    e.preventDefault();
    const name = draftName.trim();
    if (!canSave || !name) return;

    const next = [
      ...savedTimetables,
      {
        id: Date.now().toString(),
        name,
        addedCourses: Object.fromEntries(
          addedCourses.map((course) => [
            course.code,
            { sections: course.selectedSections || {} },
          ])
        ),
      },
    ];
    setSavedTimetables(next);
    persistSavedTimetables(next);

    setDraftName("");
    setIsNaming(false);
  }

  function handleDeleteSavedTimetable(id) {
    const next = savedTimetables.filter((item) => item.id !== id);
    setSavedTimetables(next);
    persistSavedTimetables(next);
  }

  return (
    <div className="w-full mx-auto p-4">
      <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <h1 className="text-2xl font-semibold">Timetable</h1>

            <div
              role="group"
              aria-label="Select semester"
              className="relative inline-grid grid-cols-2 bg-base-200 p-1 rounded-lg border border-base-300"
            >
              {/* Slider for semester control */}
              <span
                aria-hidden="true"
                className={`absolute top-1 bottom-1 left-1 w-[calc(50%-0.25rem)] rounded-md bg-primary shadow-sm transition-transform duration-200 ease-out ${selectedSemester === SEMESTERS[1] ? "translate-x-full" : "translate-x-0"
                  }`}
              />

              {SEMESTERS.map((semester) => {
                const isActive = selectedSemester === semester;
                return (
                  <button
                    key={semester}
                    type="button"
                    onClick={() => setSelectedSemester(semester)}
                    aria-pressed={isActive}
                    className={`relative z-10 px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${isActive ? "text-primary-content" : "text-base-content/70 hover:text-base-content"
                      }`}
                  >
                    {semester}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col items-end gap-2 shrink-0">
            {savedTimetables.length === 0 ? (
              <button
                type="button"
                disabled
                className="btn btn-sm btn-outline"
              >
                Load Timetable
              </button>
            ) : (
              <div className="dropdown dropdown-end">
                <button
                  type="button"
                  tabIndex={0}
                  className="btn btn-sm btn-outline"
                >
                  Load Timetable
                </button>

                <ul
                  tabIndex={0}
                  className="dropdown-content menu bg-base-100 rounded-box z-30 w-60 p-2 shadow-lg border border-base-300 mt-1"
                >
                  {savedTimetables.map((saved) => (
                    <li key={saved.id} className="flex flex-row items-center justify-between">
                      <button
                        type="button"
                        onClick={() => {
                          onLoadTimetable(saved.addedCourses);
                          document.activeElement?.blur();
                        }}
                        className="flex-1 text-left truncate"
                      >
                        {saved.name}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSavedTimetable(saved.id);
                        }}
                        aria-label={`Delete ${saved.name}`}
                        className="btn btn-ghost btn-xs text-error px-1.5"
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {isNaming ? (
              <form onSubmit={handleSave} className="flex items-center gap-2">
                <input
                  type="text"
                  autoFocus
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="Timetable name..."
                  className="input input-bordered input-sm"
                />
                <button type="submit" disabled={!draftName.trim()} className="btn btn-primary btn-sm">
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsNaming(false);
                    setDraftName("");
                  }}
                  className="btn btn-ghost btn-sm"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <button
                type="button"
                disabled={!canSave}
                onClick={() => setIsNaming(true)}
                className="btn btn-primary btn-sm"
              >
                Save Timetable
              </button>
            )}
          </div>
        </div>

        <ConflictBanner
          conflicts={conflicts}
          onSelectCourse={setSelectedCourseId}
        />

        <div className="grid grid-cols-8 w-full border-t border-l border-black">
          {/* Empty top-left cell */}
          <div className="col-span-1 h-10 border-b border-r border-black" />

          {/* Header for days of the week */}
          <div className="col-span-7 h-10 grid grid-cols-7">
            {DAYS_OF_WEEK.map((day) => (
              <div key={day} className="border-b border-r border-black flex justify-center items-center">
                {day}
              </div>
            ))}
          </div>

          {/* Background grid */}
          <div className="col-span-8 relative grid grid-cols-8">
            {hours.map((hour) => (
              <React.Fragment key={hour}>
                <div className="col-span-1 h-20 border-b border-r border-black flex justify-center items-center">
                  {hour}
                </div>
                <div className="col-span-7 grid grid-cols-7 h-20">
                  {Array.from({ length: 7 }).map((_, i) => (
                    <div key={i} className="border-b border-r border-black" />
                  ))}
                </div>
              </React.Fragment>
            ))}

            {/* Overlay for section blocks */}
            <div className="absolute inset-0 pointer-events-none grid grid-cols-8">
              <div className="col-span-1" />
              <div className="col-span-7 grid grid-cols-7">
                {scheduleBlocks.map((block) => (
                  <div
                    key={block.id}
                    className="relative h-full"
                    style={{ gridColumnStart: block.gridColumnStart, gridRowStart: 1 }}
                  >
                    <ScheduleBlock block={block} onSelect={setSelectedCourseId} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Course details popup */}
        <CourseModal
          course={selectedCourse}
          onClose={() => setSelectedCourseId(null)}
          onToggleFavourite={onToggleFavourite}
          onToggleAddedToTimetable={onToggleAddedToTimetable}
          onSelectSection={onSelectSection}
        />
      </section>
    </div>
  );
}

export default TimetablePage;

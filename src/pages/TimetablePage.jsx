import React, { useMemo, useState, useEffect } from "react";
import { formatTime } from "../utils/formatTime.js";
import {
  DAYS_OF_WEEK,
  START_OF_DAY,
  WORKING_HOURS,
  createScheduleBlocks,
} from "../utils/scheduleBlocks.js";
import CourseDetails from "../components/CourseDetails.jsx";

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
            onClose(); // Auto-close modal when course is removed from timetable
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
        <div className="text-xs font-bold truncate">
          {block.courseCode} · {block.type}
        </div>
        <div className="text-[11px] font-medium line-clamp-2 leading-tight opacity-90">
          {block.courseName}
        </div>
      </div>
      <div className="w-full text-[10px] flex justify-between items-center mt-1 opacity-80">
        <span className="truncate mr-1">{block.room}</span>
        <span className="shrink-0 font-medium">{formatTime(block.startTime)}</span>
      </div>
    </button>
  );
}

function TimetablePage({
  courses,
  onToggleFavourite,
  onToggleAddedToTimetable,
  onSelectSection,
}) {
  const [selectedCourseId, setSelectedCourseId] = useState(null);

  const hours = Array.from(
    { length: WORKING_HOURS },
    (_, i) => `${i + START_OF_DAY}:00 - ${i + START_OF_DAY + 1}:00`
  );

  const scheduleBlocks = useMemo(() => {
    const addedCourses = courses.filter((course) => course.isAdded);
    return createScheduleBlocks(addedCourses);
  }, [courses]);

  const selectedCourse = useMemo(
    () => courses.find((c) => c.id === selectedCourseId) || null,
    [courses, selectedCourseId]
  );

  return (
    <div className="w-full mx-auto space-y-6 p-4">
      <h1 className="text-2xl font-semibold">Timetable</h1>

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
    </div>
  );
}

export default TimetablePage;

import React, { useMemo } from "react";
import { formatTime } from "../utils/formatTime.js";
import { DAYS_OF_WEEK, START_OF_DAY, WORKING_HOURS, createScheduleBlocks } from "../utils/scheduleBlocks.js"

function AddBlock({ block }) {
  return (
    <div
      className="absolute pointer-events-auto bg-blue-100 border border-blue-400 p-2 overflow-hidden flex flex-col justify-between shadow-sm"
      style={block.style}
    >
      <div>
        <div className="text-xs font-bold text-blue-900 truncate">
          {block.courseCode} · {block.type}
        </div>
        <div className="text-[11px] font-medium text-blue-800 line-clamp-2 leading-tight">
          {block.courseName}
        </div>
      </div>
      <div className="text-[10px] text-blue-700 flex justify-between items-center mt-1">
        <span className="truncate mr-1">{block.room}</span>
        <span className="shrink-0 font-medium">{formatTime(block.startTime)}</span>
      </div>
    </div>
  )
}

function TimetablePage({ courses }) {
  const hours = Array.from({ length: WORKING_HOURS }, (_, i) => `${i + START_OF_DAY}:00 - ${i + START_OF_DAY + 1}:00`);
  const scheduleBlocks = useMemo(() => {
    const addedCourses = courses.filter((course) => course.isAdded);
    return createScheduleBlocks(addedCourses);
  }, [courses]);

  return (
    <div className="w-full mx-auto space-y-6 p-4">
      <h1 className="text-2xl font-semibold mb-6">Timetable</h1>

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

        {/* Rows for each hour of the day */}
        <div className="col-span-8 relative grid grid-cols-8">
          {hours.map((hour) => (
            <React.Fragment key={hour}>
              <div className="col-span-1 h-20 border-b border-r border-black flex justify-center items-center">
                {hour}
              </div>
              <div className="col-span-7 relative grid grid-cols-7 h-20">
                {Array.from({ length: 7 }).map((_, i) => (
                  <div key={i} className="border-b border-r border-black" />
                ))}
              </div>
            </React.Fragment>
          ))}

          {/* Overlay for added courses */}
          <div className="absolute inset-0 pointer-events-none grid grid-cols-8">
            <div className="col-span-1" />
            <div className="col-span-7 grid grid-cols-7">
              {scheduleBlocks.map((block) => (
                <div
                  key={block.id}
                  className="relative h-full pr-[1px]"
                  style={{ gridColumnStart: block.gridColumnStart, gridRowStart: 1 }}
                >
                  <AddBlock block={block} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TimetablePage;
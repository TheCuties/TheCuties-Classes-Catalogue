import { toHours } from "../utils/formatTime.js"
import { getSelectedSections } from "../utils/sections.js";

export const DAYS_OF_WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const START_OF_DAY = 8;
export const WORKING_HOURS = 14;

// creates the style for individual section blocks
function calculateBlockPosition(startTime, endTime, dayIndex) {
  return {
    gridColumnStart: dayIndex + 1,
    style: {
      top: `${((startTime - START_OF_DAY) / WORKING_HOURS) * 100}%`,
      height: `${((endTime - startTime) / WORKING_HOURS) * 100}%`,
      left: 0,
      right: "1px",
    },
  };
}

// iterates through courses, convert to blocks, and 
export function createScheduleBlocks(courses) {
  return courses.flatMap((course) =>
    getSelectedSections(course).flatMap((section) =>
      section.schedule.reduce((blocks, day) => {
        const dayIndex = DAYS_OF_WEEK.indexOf(day);
        if (dayIndex === -1) return blocks;

        const { gridColumnStart, style } = calculateBlockPosition(
          toHours(section.startTime),
          toHours(section.endTime),
          dayIndex
        );

        blocks.push({
          id: `${section.crn}-${day}`,
          courseCode: course.code,
          courseName: course.name,
          type: section.type,
          room: section.room,
          startTime: section.startTime,
          gridColumnStart,
          style,
        });

        return blocks;
      }, [])
    )
  );
}
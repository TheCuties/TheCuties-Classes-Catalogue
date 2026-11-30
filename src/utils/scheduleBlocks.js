import { toHours, formatTime } from "../utils/formatTime.js";
import { getSelectedSections } from "../utils/sections.js";
import { getCourseColorStyle, CONFLICT_COLOR_STYLE } from "../utils/courseColors.js"

export const DAYS_OF_WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const START_OF_DAY = 8;
export const WORKING_HOURS = 14;

export function createScheduleBlocks(courses, semester) {
  const blocksByDay = Array.from({ length: DAYS_OF_WEEK.length }, () => []);

  courses.forEach((course) => {
    const colorStyle = getCourseColorStyle(course.code);

    getSelectedSections(course).forEach((section) => {
      const courseSemester = course.semester;
      if (semester && courseSemester !== semester) return;

      const startHour = toHours(section.startTime);
      const endHour = toHours(section.endTime);

      section.schedule.forEach((day) => {
        const dayIndex = DAYS_OF_WEEK.indexOf(day);
        if (dayIndex === -1) return;

        blocksByDay[dayIndex].push({
          id: `${section.crn}-${day}`,
          courseId: course.id,
          courseCode: course.code,
          courseName: course.name,
          type: section.type,
          room: section.room,
          startHour,
          endHour,
          gridColumnStart: dayIndex + 1,
          colorStyle,
          day,
        });
      });
    });
  });

  return blocksByDay.flatMap(layoutDayBlocks);
}

function layoutDayBlocks(dayBlocks) {
  const sorted = [...dayBlocks].sort(
    (a, b) => a.startHour - b.startHour || b.endHour - a.endHour
  );

  return groupConflictClusters(sorted).flatMap(placeClusterColumns);
}

function groupConflictClusters(sortedBlocks) {
  const clusters = [];
  let currentCluster = [];
  let clusterEnd = -Infinity;

  for (const block of sortedBlocks) {
    if (currentCluster.length > 0 && block.startHour < clusterEnd) {
      currentCluster.push(block);
      clusterEnd = Math.max(clusterEnd, block.endHour);
    } else {
      currentCluster = [block];
      clusters.push(currentCluster);
      clusterEnd = block.endHour;
    }
  }

  return clusters;
}

function placeClusterColumns(cluster) {
  const columnEndHours = [];

  const placed = cluster.map((block) => {
    let colIndex = columnEndHours.findIndex((endHour) => endHour <= block.startHour);
    if (colIndex === -1) {
      colIndex = columnEndHours.length;
      columnEndHours.push(block.endHour);
    } else {
      columnEndHours[colIndex] = block.endHour;
    }
    return { ...block, colIndex };
  });

  const totalCols = columnEndHours.length;
  const hasConflict = totalCols > 1;

  return placed.map(({ colIndex, colorStyle, ...block }) => ({
    ...block,
    hasConflict,
    style: {
      ...calculateBlockPosition(block.startHour, block.endHour, colIndex, totalCols),
      ...(hasConflict ? CONFLICT_COLOR_STYLE : colorStyle),
    },
  }));
}

function calculateBlockPosition(startHour, endHour, colIndex, totalCols) {
  const rightPercent = ((totalCols - 1 - colIndex) / totalCols) * 100;

  return {
    top: `${((startHour - START_OF_DAY) / WORKING_HOURS) * 100}%`,
    height: `calc(${((endHour - startHour) / WORKING_HOURS) * 100}% - 1px)`,
    left: `${(colIndex / totalCols) * 100}%`,
    right: rightPercent === 0 ? "1px" : `calc(${rightPercent}% + 1px)`,
  };
}

export function getScheduleConflicts(blocks) {
  const conflicts = [];

  for (const day of DAYS_OF_WEEK) {
    const dayConflicts = blocks
      .filter((b) => b.day === day && b.hasConflict)
      .sort((a, b) => a.startHour - b.startHour);

    if (dayConflicts.length < 2) continue;

    const clusters = groupConflictClusters(dayConflicts);

    for (const cluster of clusters) {
      if (cluster.length < 2) continue;

      conflicts.push({
        id: `${day}-${cluster.map((b) => b.id).join("-")}`,
        day,
        blocks: cluster,
        summary: cluster
          .map((b) => `${b.courseCode} (${b.type}, ${formatTime(b.startTime)})`)
          .join(" overlaps with "),
      });
    }
  }

  return conflicts;
}

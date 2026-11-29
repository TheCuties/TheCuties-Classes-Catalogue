// Helpers for working with a course's sections.

// The section types, in the order they are shown.
// "type" must match the API exactly. "title" is the heading on the page.
export const SECTION_GROUPS = [
  { type: "Lecture", title: "Lecture sections" },
  { type: "Tutorial", title: "Tutorial sections" },
  { type: "Laboratory", title: "Laboratory sections" },
];

// Groups a course's sections by type, leaving out types with no sections.
// Example: [{ type: "Lecture", title: "Lecture sections", sections: [...] }, ...]
export function groupSections(course) {
  const sections = course.sections || [];
  return SECTION_GROUPS
    .map((group) => ({
      ...group,
      sections: sections.filter((section) => section.type === group.type),
    }))
    .filter((group) => group.sections.length > 0);
}

// The CRN selected for one group.
// Uses the course's saved choice if it's valid, otherwise the first section (the default).
export function selectedCrnFor(course, group) {
  const picked = course.selectedSections?.[group.type];
  const exists = group.sections.some((section) => section.crn === picked);
  return exists ? picked : group.sections[0].crn;
}

// The selected section objects for a course: one per type.
// The timetable uses this to know which sections to draw.
export function getSelectedSections(course) {
  return groupSections(course).map((group) => {
    const crn = selectedCrnFor(course, group);
    return group.sections.find((section) => section.crn === crn);
  });
}

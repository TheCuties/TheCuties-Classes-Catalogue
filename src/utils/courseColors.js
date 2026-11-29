function hashString(str) {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }
  return Math.abs(hash);
}

// Generates a unique, deterministic, non-red pastel color theme for any course code
export function getCourseColorStyle(courseCode) {
  const hash = hashString(String(courseCode));

  // Multiply by the golden angle (~137.508°) so similar IDs get starkly different hues,
  // then map cleanly into the safe [45°, 315°] range (avoiding red/orange/pink).
  const rawAngle = (hash * 137.508) % 270;
  const hue = Math.round(45 + rawAngle);

  // Subtle variation in lightness/saturation adds extra uniqueness if two hues ever get close
  const saturation = 75 + (hash % 15); // 75% - 89%
  const bgLightness = 90 + (hash % 4); // 90% - 93% (soft pastel background)

  return {
    backgroundColor: `hsl(${hue}, ${saturation}%, ${bgLightness}%)`,
    borderColor: `hsl(${hue}, ${saturation}%, 50%)`,
    color: `hsl(${hue}, 80%, 25%)`,
  };
}

export const CONFLICT_COLOR_STYLE = {
  backgroundColor: "hsl(0, 80%, 90%)",
  borderColor: "hsl(0, 80%, 50%)",
  color: "hsl(0, 80%, 25%)",
};

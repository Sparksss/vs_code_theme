/** Every color in NeonLock. Change one here, then run `npm run build`. */
export const palette = {
  // Backgrounds, from darkest to lightest. These replace borders.
  panel: "#040508",
  editor: "#07090D",
  popup: "#0D1118",
  line: "#10151D",
  control: "#1A2230",

  // Filled areas that carry a meaning.
  select: "#0B2636",
  errorArea: "#3A0F1A",
  warningArea: "#33270F",

  // Neon.
  blue: "#2EC4FF",
  green: "#39FF88",
  aqua: "#5EDFCB",
  violet: "#B49CFF",
  sand: "#FFD58A",
  orange: "#FF9466",
  red: "#FF4D6D",
  ice: "#A5DCFF",

  // Greys.
  white: "#F2F7FC",
  text: "#C9D4E0",
  comment: "#75869A",
  lineNumber: "#5C6B7E",
  placeholder: "#8494A8",
};

/**
 * Makes a color see-through.
 * @param {string} hex color as #RRGGBB
 * @param {number} percent 0 is invisible, 100 is solid
 * @returns {string} color as #RRGGBBAA
 */
export function alpha(hex, percent) {
  if (!(percent >= 0 && percent <= 100)) throw new RangeError(`percent must be 0 to 100, got ${percent}`);
  return hex + Math.round((percent / 100) * 255).toString(16).padStart(2, "0").toUpperCase();
}

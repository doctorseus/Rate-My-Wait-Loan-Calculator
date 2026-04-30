/**
 * Simple linear savings accumulation (no interest on savings).
 * @param {number} monthlySavings
 * @param {number} month - number of months elapsed
 * @returns {number|null}
 */
export function accumulatedSavings(monthlySavings, month) {
  if (monthlySavings < 0 || month < 0) return null;
  return monthlySavings * month;
}
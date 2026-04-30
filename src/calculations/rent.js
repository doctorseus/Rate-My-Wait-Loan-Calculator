/**
 * Rent at a specific month, compounding annually.
 * Year boundaries: month 0–11 = year 0 (no increase), month 12–23 = year 1, etc.
 * @param {number} monthlyRent - initial monthly rent
 * @param {number} month - 0-based month index
 * @param {number} annualIncreasePercent - e.g. 3 for 3%
 * @returns {number|null}
 */
export function monthlyRentAt(monthlyRent, month, annualIncreasePercent) {
  if (monthlyRent < 0 || month < 0 || annualIncreasePercent < 0) return null;
  const year = Math.floor(month / 12);
  return monthlyRent * Math.pow(1 + annualIncreasePercent / 100, year);
}

/**
 * Total rent paid over `months` months with annual compounding increases.
 * @param {number} monthlyRent - initial monthly rent
 * @param {number} months - number of months to sum
 * @param {number} annualIncreasePercent
 * @returns {number|null}
 */
export function totalRentCost(monthlyRent, months, annualIncreasePercent) {
  if (monthlyRent < 0 || months < 0 || annualIncreasePercent < 0) return null;
  let total = 0;
  for (let m = 0; m < months; m++) {
    total += monthlyRentAt(monthlyRent, m, annualIncreasePercent);
  }
  return total;
}
/**
 * @param {number} loanAmount
 * @param {number} annualInterestRate - percent (e.g. 5 for 5%)
 * @param {number} termMonths
 * @returns {number|null}
 */
export function monthlyPayment(loanAmount, annualInterestRate, termMonths) {
  if (loanAmount <= 0 || annualInterestRate < 0 || termMonths <= 0) return null;
  if (annualInterestRate === 0) return loanAmount / termMonths;
  const r = annualInterestRate / 100 / 12;
  return (loanAmount * r) / (1 - Math.pow(1 + r, -termMonths));
}

/**
 * Closed-form remaining balance after `month` payments.
 * @param {number} loanAmount - original principal
 * @param {number} annualInterestRate - percent
 * @param {number} payment - monthly payment amount
 * @param {number} month - number of payments made
 * @returns {number|null}
 */
export function remainingBalance(loanAmount, annualInterestRate, payment, month) {
  if (loanAmount < 0 || annualInterestRate < 0 || payment < 0 || month < 0) return null;
  if (month === 0) return loanAmount;
  if (annualInterestRate === 0) return Math.max(0, loanAmount - payment * month);
  const r = annualInterestRate / 100 / 12;
  const factor = Math.pow(1 + r, month);
  return Math.max(0, loanAmount * factor - payment * ((factor - 1) / r));
}

/**
 * Number of months to repay `loanAmount` at `payment`/month.
 * Returns null if payment doesn't cover monthly interest.
 * @param {number} payment
 * @param {number} loanAmount
 * @param {number} annualInterestRate - percent
 * @returns {number|null}
 */
export function remainingTerm(payment, loanAmount, annualInterestRate) {
  if (payment <= 0 || loanAmount <= 0 || annualInterestRate < 0) return null;
  if (annualInterestRate === 0) return loanAmount / payment;
  const r = annualInterestRate / 100 / 12;
  const denom = payment - loanAmount * r;
  if (denom <= 0) return null;
  return Math.log(payment / denom) / Math.log(1 + r);
}
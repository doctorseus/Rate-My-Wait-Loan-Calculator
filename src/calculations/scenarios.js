import { monthlyPayment as calcPayment, remainingBalance, remainingTerm as calcRemainingTerm } from './loan.js';
import { totalRentCost as calcRentCost, monthlyRentAt } from './rent.js';

function monthlyBudgetAt(baseBudget, month, annualIncreasePercent) {
  if (!annualIncreasePercent) return baseBudget;
  return baseBudget * Math.pow(1 + annualIncreasePercent / 100, Math.floor(month / 12));
}

export function runScenarios(inputs) {
  const {
    loanAmount, interestRate, loanMonths,
    monthlyBudget, budgetIncrease = 0, savingMonths,
    monthlyRent, rentIncrease,
  } = inputs;

  const payment = calcPayment(loanAmount, interestRate, loanMonths);
  const baselineCost = payment !== null ? payment * loanMonths : null;
  const r = interestRate / 100 / 12;

  // ── Chart data — Baseline ────────────────────────────────────────────────────
  const balanceData = payment !== null
    ? Array.from({ length: loanMonths + 1 }, (_, m) => ({
        month: m,
        balance: remainingBalance(loanAmount, interestRate, payment, m),
      }))
    : [];

  // ── Savings trajectory — rent paid from budget first, budget grows annually ──
  // Slope changes at each year boundary as budget and rent compound independently.
  const savingsTrajectoryData = [];
  let effectiveSavings = 0;
  for (let m = 0; m <= savingMonths; m++) {
    savingsTrajectoryData.push({ month: m, balance: loanAmount - effectiveSavings });
    if (m < savingMonths) {
      const budget = monthlyBudgetAt(monthlyBudget, m, budgetIncrease);
      const rent   = monthlyRentAt(monthlyRent, m, rentIncrease);
      effectiveSavings += Math.max(0, budget - rent);
    }
  }

  // ── Scenario A — Save First ──────────────────────────────────────────────────
  const aReducedAmount = Math.max(0, loanAmount - effectiveSavings);
  const aReducedTerm   = loanMonths - savingMonths;

  const aPaymentSame     = aReducedAmount > 0 && aReducedTerm > 0
    ? calcPayment(aReducedAmount, interestRate, aReducedTerm) : null;
  const aPaymentExtended = aReducedAmount > 0
    ? calcPayment(aReducedAmount, interestRate, loanMonths) : null;

  const aMonthsToPayOff = payment !== null && aReducedAmount > 0
    ? calcRemainingTerm(payment, aReducedAmount, interestRate) : null;
  const aTotalMonths = aMonthsToPayOff !== null ? savingMonths + aMonthsToPayOff : null;

  const aTotalLoanCost = aPaymentExtended !== null ? aPaymentExtended * loanMonths : null;
  const aRentCost      = calcRentCost(monthlyRent, savingMonths, rentIncrease);
  const aTotalCost     = aTotalLoanCost !== null && aRentCost !== null
    ? aTotalLoanCost + aRentCost : null;

  // ── Chart data — Scenario A balance ─────────────────────────────────────────
  const aBalanceData = [];
  if (aReducedAmount > 0 && aMonthsToPayOff !== null) {
    const aPhaseEnd = Math.ceil(aMonthsToPayOff);
    for (let k = 0; k <= aPhaseEnd; k++) {
      aBalanceData.push({
        month: savingMonths + k,
        balance: remainingBalance(aReducedAmount, interestRate, payment, k),
      });
    }
  }

  // ── Scenario B — Overpay Now (simulated month-by-month) ─────────────────────
  // Variable budget breaks the closed-form balance formula, so we simulate.
  const bBalanceData = [];
  let bSimBalance = loanAmount;
  let bPhase1Cost = 0;
  let bEarlyPayoffMonths = null; // fractional total months if paid off in phase 1

  if (payment !== null) {
    bBalanceData.push({ month: 0, balance: loanAmount });
    for (let m = 0; m < savingMonths; m++) {
      const budget   = monthlyBudgetAt(monthlyBudget, m, budgetIncrease);
      const totalPmt = payment + budget;
      const bPrev    = bSimBalance;
      bPhase1Cost   += totalPmt;
      bSimBalance    = Math.max(0, bSimBalance * (1 + r) - totalPmt);
      bBalanceData.push({ month: m + 1, balance: bSimBalance });
      if (bSimBalance === 0) {
        // Compute exact fractional payoff month from the pre-payment balance
        const frac      = calcRemainingTerm(totalPmt, bPrev, interestRate) ?? 0;
        bEarlyPayoffMonths = m + frac;
        bPhase1Cost     = (bPhase1Cost - totalPmt) + totalPmt * frac;
        break;
      }
    }
  }

  const bBalanceAfter      = payment !== null ? bSimBalance : null;
  const bPayoffDuringOverpay = bBalanceAfter === 0;

  let bTotalMonths, bTotalCost, bPaymentSame, bPaymentExtended;

  if (bPayoffDuringOverpay) {
    bTotalMonths     = bEarlyPayoffMonths ?? savingMonths;
    bTotalCost       = bPhase1Cost;
    bPaymentSame     = null;
    bPaymentExtended = null;
  } else if (bBalanceAfter !== null && bBalanceAfter > 0) {
    const bMonthsToPayOff = calcRemainingTerm(payment, bBalanceAfter, interestRate);
    bTotalMonths     = bMonthsToPayOff !== null ? savingMonths + bMonthsToPayOff : null;
    bTotalCost       = bTotalMonths !== null
      ? bPhase1Cost + payment * (bTotalMonths - savingMonths) : null;
    bPaymentSame     = aReducedTerm > 0
      ? calcPayment(bBalanceAfter, interestRate, aReducedTerm) : null;
    bPaymentExtended = calcPayment(bBalanceAfter, interestRate, loanMonths);

    if (bTotalMonths !== null) {
      const phase2End = Math.ceil(bTotalMonths - savingMonths);
      for (let k = 1; k <= phase2End; k++) {
        bBalanceData.push({
          month: savingMonths + k,
          balance: remainingBalance(bBalanceAfter, interestRate, payment, k),
        });
      }
    }
  } else {
    bTotalMonths = null; bTotalCost = null; bPaymentSame = null; bPaymentExtended = null;
  }

  return {
    monthlyPayment: payment,
    baselineCost,
    totalSavings: effectiveSavings,
    balanceData,
    aBalanceData,
    bBalanceData,
    savingsTrajectoryData,
    scenarioA: {
      paymentSameTerm:      aPaymentSame,
      paymentExtendedTerm:  aPaymentExtended,
      totalMonths:          aTotalMonths,
      totalLoanCost:        aTotalLoanCost,
      rentCost:             aRentCost,
      totalCost:            aTotalCost,
      deltaMonths:          aTotalMonths !== null ? aTotalMonths - loanMonths : null,
      deltaFullCost:        aTotalCost !== null && baselineCost !== null ? aTotalCost - baselineCost : null,
      deltaPaymentSame:     aPaymentSame !== null && payment !== null ? aPaymentSame - payment : null,
      deltaPaymentExtended: aPaymentExtended !== null && payment !== null ? aPaymentExtended - payment : null,
    },
    scenarioB: {
      balanceAfterOverpay:  bBalanceAfter,
      paymentSameTerm:      bPaymentSame,
      paymentExtendedTerm:  bPaymentExtended,
      totalMonths:          bTotalMonths,
      totalCost:            bTotalCost,
      deltaMonths:          bTotalMonths !== null ? bTotalMonths - loanMonths : null,
      deltaFullCost:        bTotalCost !== null && baselineCost !== null ? bTotalCost - baselineCost : null,
      deltaPaymentSame:     bPaymentSame !== null && payment !== null ? bPaymentSame - payment : null,
      deltaPaymentExtended: bPaymentExtended !== null && payment !== null ? bPaymentExtended - payment : null,
    },
  };
}
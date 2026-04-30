import { monthlyPayment, remainingBalance, remainingTerm } from './calculations/loan.js';
import { accumulatedSavings } from './calculations/savings.js';
import { monthlyRentAt, totalRentCost } from './calculations/rent.js';
import { runScenarios } from './calculations/scenarios.js';

function near(a, b, tol = 0.01) {
  return typeof a === 'number' && Math.abs(a - b) < tol;
}

let failures = 0;
function check(condition, msg) {
  if (!condition) {
    console.error('FAIL:', msg);
    failures++;
  }
}

// --- loan.js ---

// Standard 30-year fixed: $300k, 5%, 360 months → ~$1610.47/mo
const pmt = monthlyPayment(300000, 5, 360);
check(near(pmt, 1610.47, 0.5), `monthlyPayment(300k,5%,360) ≈ 1610.47, got ${pmt}`);

// Zero interest: payment = principal / months
check(monthlyPayment(120000, 0, 120) === 1000, 'monthlyPayment: 0% interest');

// Invalid inputs → null
check(monthlyPayment(0, 5, 360) === null, 'monthlyPayment: zero amount → null');
check(monthlyPayment(300000, 5, 0) === null, 'monthlyPayment: zero term → null');
check(monthlyPayment(-1, 5, 360) === null, 'monthlyPayment: negative amount → null');

// remainingBalance: month 0 = original principal
check(remainingBalance(300000, 5, pmt, 0) === 300000, 'remainingBalance: month 0 = principal');

// After full term, balance ≈ 0
check(near(remainingBalance(300000, 5, pmt, 360), 0, 1), 'remainingBalance: month 360 ≈ 0');

// At month 120 (10 years into 30-year loan) balance should be ~$244,026
check(near(remainingBalance(300000, 5, pmt, 120), 244026, 1), 'remainingBalance: after 10 years');

// Invalid inputs → null
check(remainingBalance(-1, 5, pmt, 0) === null, 'remainingBalance: negative loanAmount → null');
check(remainingBalance(300000, 5, pmt, -1) === null, 'remainingBalance: negative month → null');

// remainingTerm: should recover the original term when given exact payment
check(near(remainingTerm(pmt, 300000, 5), 360, 0.5), `remainingTerm recovers 360, got ${remainingTerm(pmt, 300000, 5)}`);

// Payment too low to cover interest → null
check(remainingTerm(100, 300000, 5) === null, 'remainingTerm: payment < monthly interest → null');

// Invalid inputs → null
check(remainingTerm(0, 300000, 5) === null, 'remainingTerm: zero payment → null');
check(remainingTerm(pmt, 0, 5) === null, 'remainingTerm: zero loanAmount → null');

// --- savings.js ---

check(accumulatedSavings(500, 12) === 6000, 'accumulatedSavings: 500/mo × 12');
check(accumulatedSavings(500, 0) === 0, 'accumulatedSavings: 0 months = 0');
check(accumulatedSavings(0, 12) === 0, 'accumulatedSavings: 0/mo');
check(accumulatedSavings(-1, 12) === null, 'accumulatedSavings: negative savings → null');

// --- rent.js ---

// No increase: rent flat
check(monthlyRentAt(1000, 0, 0) === 1000, 'monthlyRentAt: month 0, 0% increase');
check(monthlyRentAt(1000, 11, 5) === 1000, 'monthlyRentAt: month 11 still year 0');

// 10% annual increase: year 1 starts at month 12
check(near(monthlyRentAt(1000, 12, 10), 1100), 'monthlyRentAt: month 12, 10% → 1100');
check(near(monthlyRentAt(1000, 24, 10), 1210), 'monthlyRentAt: month 24, 10%×2 → 1210');

// totalRentCost with no increase
check(totalRentCost(1000, 12, 0) === 12000, 'totalRentCost: 12mo, no increase');
check(totalRentCost(1000, 0, 5) === 0, 'totalRentCost: 0 months');

// 10% increase: months 0–11 = 1000, months 12–23 = 1100 → 12000 + 13200 = 25200
check(near(totalRentCost(1000, 24, 10), 25200), 'totalRentCost: 24mo, 10% annual → 25200');

// Invalid inputs → null
check(monthlyRentAt(-1, 12, 5) === null, 'monthlyRentAt: negative rent → null');
check(totalRentCost(1000, -1, 5) === null, 'totalRentCost: negative months → null');

// --- scenarios.js — 3 hand-validated test cases ---

// Case 1: 300k, 5%, 360mo, 500/mo budget, 24mo saving
{
  const r = runScenarios({ loanAmount: 300000, interestRate: 5, loanMonths: 360,
                           monthlyBudget: 500, savingMonths: 24, monthlyRent: 0, rentIncrease: 0 });
  check(near(r.monthlyPayment, 1610.46, 0.5),           'case1: monthlyPayment ≈ 1610.46');
  check(near(r.scenarioA.paymentSameTerm, 1594.29, 0.5),'case1: A paymentSame ≈ 1594.29');
  check(near(r.scenarioA.paymentExtendedTerm, 1546.05, 0.5), 'case1: A paymentExtended ≈ 1546.05');
  check(near(r.scenarioA.totalMonths, 352.76, 0.5),     'case1: A totalMonths ≈ 352.76');
  check(near(r.scenarioA.deltaMonths, -7.24, 0.5),      'case1: A deltaMonths ≈ -7.24');
  check(near(r.scenarioA.totalLoanCost, 556576.66, 1),  'case1: A totalLoanCost ≈ 556577');
  check(near(r.scenarioB.balanceAfterOverpay, 278328.40, 1), 'case1: B balance ≈ 278328');
  check(near(r.scenarioB.totalMonths, 330.24, 0.5),     'case1: B totalMonths ≈ 330.24');
  check(near(r.scenarioB.deltaMonths, -29.76, 0.5),     'case1: B deltaMonths ≈ -29.76');
  check(near(r.scenarioB.paymentSameTerm, 1540.75, 0.5),'case1: B paymentSame ≈ 1540.75');
  check(near(r.scenarioB.paymentExtendedTerm, 1494.13, 0.5), 'case1: B paymentExtended ≈ 1494.13');
}

// Case 2: 200k, 3.5%, 240mo, 800/mo budget, 12mo saving
{
  const r = runScenarios({ loanAmount: 200000, interestRate: 3.5, loanMonths: 240,
                           monthlyBudget: 800, savingMonths: 12, monthlyRent: 0, rentIncrease: 0 });
  check(near(r.monthlyPayment, 1159.92, 0.5),           'case2: monthlyPayment ≈ 1159.92');
  check(near(r.scenarioA.paymentSameTerm, 1144.48, 0.5),'case2: A paymentSame ≈ 1144.48');
  check(near(r.scenarioA.paymentExtendedTerm, 1104.24, 0.5), 'case2: A paymentExtended ≈ 1104.24');
  check(near(r.scenarioA.totalMonths, 235.72, 0.5),     'case2: A totalMonths ≈ 235.72');
  check(near(r.scenarioB.balanceAfterOverpay, 183213.38, 1), 'case2: B balance ≈ 183213');
  check(near(r.scenarioB.totalMonths, 224.02, 0.5),     'case2: B totalMonths ≈ 224.02');
}

// Case 3: 0 saving months — A reduces to original loan, B balance = original amount
{
  const r = runScenarios({ loanAmount: 150000, interestRate: 4, loanMonths: 180,
                           monthlyBudget: 500, savingMonths: 0, monthlyRent: 0, rentIncrease: 0 });
  check(near(r.monthlyPayment, 1109.53, 0.5),           'case3: monthlyPayment ≈ 1109.53');
  check(near(r.scenarioA.paymentSameTerm, r.monthlyPayment, 0.01), 'case3: A paymentSame == original (no saving)');
  check(near(r.scenarioA.totalMonths, 180, 0.5),        'case3: A totalMonths ≈ 180 (no saving)');
  check(r.scenarioB.balanceAfterOverpay === 150000,     'case3: B balance = 150000 (no overpay period)');
}

// --- scenarios.js — Milestone 4: rent wiring ---

// rent=0 → A totalCost equals loan-only cost
{
  const r = runScenarios({ loanAmount: 300000, interestRate: 5, loanMonths: 360,
                           monthlyBudget: 500, savingMonths: 24, monthlyRent: 0, rentIncrease: 0 });
  check(near(r.scenarioA.rentCost, 0),                              'rent=0: A rentCost == 0');
  check(near(r.scenarioA.totalCost, r.scenarioA.totalLoanCost, 0.001), 'rent=0: A totalCost == totalLoanCost');
}

// rent>0 → A totalCost includes rent (24mo at 1000, 3% → 12000+12360=24360)
{
  const r = runScenarios({ loanAmount: 300000, interestRate: 5, loanMonths: 360,
                           monthlyBudget: 500, savingMonths: 24, monthlyRent: 1000, rentIncrease: 3 });
  check(near(r.scenarioA.rentCost, 24360, 0.01),                    'rent>0: A rentCost ≈ 24360');
  check(near(r.scenarioA.totalCost, r.scenarioA.totalLoanCost + 24360, 0.01), 'rent>0: A totalCost = loan + rent');
}

// savingMonths=0 → A and B total cost both equal baseline (boundary condition)
{
  const r = runScenarios({ loanAmount: 300000, interestRate: 5, loanMonths: 360,
                           monthlyBudget: 500, savingMonths: 0, monthlyRent: 0, rentIncrease: 0 });
  check(near(r.scenarioA.totalCost, r.baselineCost, 0.01), 'savingMonths=0: A totalCost == baseline');
  check(near(r.scenarioB.totalCost, r.baselineCost, 0.01), 'savingMonths=0: B totalCost == baseline');
}

// B actual cost for case 1 (300k,5%,360,500/mo,24mo)
{
  const r = runScenarios({ loanAmount: 300000, interestRate: 5, loanMonths: 360,
                           monthlyBudget: 500, savingMonths: 24, monthlyRent: 0, rentIncrease: 0 });
  check(near(r.scenarioB.totalCost, 543834.87, 1),          'case1: B actualCost ≈ 543835');
  check(r.scenarioB.totalCost < r.baselineCost,             'case1: B costs less than baseline');
}

// Case 4: early payoff — large budget pays off loan within the saving period
// 100k, 5%, 120mo, 2000/mo budget, 60mo saving → paid off ~35 months in
{
  const r = runScenarios({ loanAmount: 100000, interestRate: 5, loanMonths: 120,
                           monthlyBudget: 2000, savingMonths: 60, monthlyRent: 0, rentIncrease: 0 });
  check(r.scenarioB.balanceAfterOverpay === 0,            'case4: B balance = 0 (paid off early)');
  check(r.scenarioB.totalMonths < 60,                     'case4: B totalMonths < savingMonths');
  check(near(r.scenarioB.totalMonths, 35.17, 0.5),        `case4: B totalMonths ≈ 35.17, got ${r.scenarioB.totalMonths}`);
  check(r.scenarioB.totalCost < r.baselineCost,           'case4: B totalCost < baseline');
  check(r.scenarioB.totalCost < r.baselineCost * 0.9,     'case4: B totalCost well below baseline');
}

// Summary
if (failures === 0) {
  console.log('%cAll tests passed ✓', 'color: green; font-weight: bold');
} else {
  console.error(`${failures} test(s) failed`);
}

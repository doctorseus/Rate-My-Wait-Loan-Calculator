function setField(id, value) {
  const el = document.getElementById(id);
  if (!el) return;
  el.value = value ?? '—';
}

function fmt(value, decimals = 2) {
  return value === null ? null : value.toFixed(decimals);
}

function fmtDelta(value, delta, vDec = 2, dDec = 2) {
  if (value === null) return null;
  if (delta === null) return value.toFixed(vDec);
  const sign = delta >= 0 ? '+' : '';
  return `${value.toFixed(vDec)} (${sign}${delta.toFixed(dDec)})`;
}

export function renderOutputs(results) {
  const { scenarioA: A, scenarioB: B } = results;

  setField('monthly-payment', fmt(results.monthlyPayment));
  setField('total-savings',   fmt(results.totalSavings));
  setField('baseline-cost',   fmt(results.baselineCost));

  // Scenario A
  setField('a-payment-same',     fmtDelta(A.paymentSameTerm,     A.deltaPaymentSame));
  setField('a-payment-extended', fmtDelta(A.paymentExtendedTerm, A.deltaPaymentExtended));
  setField('a-months-free',      fmtDelta(A.totalMonths,         A.deltaMonths,    1, 1));
  setField('a-rent-cost',        fmt(A.rentCost));
  setField('a-total-cost',       fmtDelta(A.totalCost,           A.deltaFullCost));

  // Scenario B
  setField('b-payment-same',     fmtDelta(B.paymentSameTerm,     B.deltaPaymentSame));
  setField('b-payment-extended', fmtDelta(B.paymentExtendedTerm, B.deltaPaymentExtended));
  setField('b-months-free',      fmtDelta(B.totalMonths,         B.deltaMonths,    1, 1));
  setField('b-total-cost',       fmtDelta(B.totalCost,           B.deltaFullCost));
}
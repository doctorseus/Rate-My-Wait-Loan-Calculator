let _onChange = null;

function notify() {
  if (_onChange) _onChange();
}

function bindPair(textId, sliderId) {
  const text = document.getElementById(textId);
  const slider = sliderId ? document.getElementById(sliderId) : null;

  text.addEventListener('input', () => {
    if (slider) slider.value = text.value;
    notify();
  });

  if (slider) {
    slider.addEventListener('input', () => {
      text.value = slider.value;
      notify();
    });
  }
}

export function initInputs(onChange) {
  _onChange = onChange;
  bindPair('loan-amount', null);
  bindPair('interest-rate', 'interest-rate-slider');
  bindPair('loan-months', 'loan-months-slider');
  bindPair('monthly-budget', 'monthly-budget-slider');
  bindPair('budget-increase', 'budget-increase-slider');
  bindPair('saving-months', 'saving-months-slider');
  bindPair('monthly-rent', 'monthly-rent-slider');
  bindPair('rent-increase', 'rent-increase-slider');
}

export function readInputs() {
  function val(id) {
    return parseFloat(document.getElementById(id).value) || 0;
  }
  return {
    loanAmount:   val('loan-amount'),
    interestRate: val('interest-rate'),
    loanMonths:   val('loan-months'),
    monthlyBudget:  val('monthly-budget'),
    budgetIncrease: val('budget-increase'),
    savingMonths:   val('saving-months'),
    monthlyRent:  val('monthly-rent'),
    rentIncrease: val('rent-increase'),
  };
}
import { initInputs, readInputs } from './ui/inputs.js';
import { renderOutputs } from './ui/outputs.js';
import { runScenarios } from './calculations/scenarios.js';
import { renderBalanceChart } from './charts/balanceChart.js';
import { renderComparisonChart } from './charts/comparisonChart.js';

function update() {
  const inputs = readInputs();
  const results = runScenarios(inputs);
  renderOutputs(results);
  renderBalanceChart(results.balanceData, results.aBalanceData, results.bBalanceData, results.savingsTrajectoryData);
  renderComparisonChart([
    { label: 'Baseline',   value: results.baselineCost },
    { label: 'Scenario A', value: results.scenarioA.totalCost },
    { label: 'Scenario B', value: results.scenarioB.totalCost },
  ]);
}

initInputs(update);
update();
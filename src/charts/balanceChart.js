/* global d3 */

const MARGIN = { top: 15, right: 20, bottom: 38, left: 68 };
const TOTAL_HEIGHT = 260;
const IH = TOTAL_HEIGHT - MARGIN.top - MARGIN.bottom;

export function renderBalanceChart(baselineData, aData, bData, savingsData) {
  const container = document.getElementById('balance-chart');
  d3.select(container).selectAll('*').remove();
  if (!baselineData || baselineData.length < 2) return;

  const iw = container.clientWidth - MARGIN.left - MARGIN.right;

  const svg = d3.select(container).append('svg')
    .attr('width', container.clientWidth)
    .attr('height', TOTAL_HEIGHT)
    .append('g')
    .attr('transform', `translate(${MARGIN.left},${MARGIN.top})`);

  const allData = [...baselineData, ...(aData || []), ...(bData || []), ...(savingsData || [])];

  const x = d3.scaleLinear()
    .domain([0, d3.max(allData, d => d.month)])
    .range([0, iw]);

  const y = d3.scaleLinear()
    .domain([0, d3.max(allData, d => d.balance)])
    .range([IH, 0]);

  svg.append('g')
    .attr('class', 'chart-axis')
    .attr('transform', `translate(0,${IH})`)
    .call(d3.axisBottom(x).ticks(8));

  svg.append('g')
    .attr('class', 'chart-axis')
    .call(d3.axisLeft(y).tickFormat(v => `${(v / 1000).toFixed(0)}k`));

  svg.append('text')
    .attr('x', iw / 2).attr('y', IH + 32)
    .attr('text-anchor', 'middle').attr('font-size', '11px').attr('fill', '#6c757d')
    .text('months');

  svg.append('text')
    .attr('transform', 'rotate(-90)')
    .attr('x', -IH / 2).attr('y', -55)
    .attr('text-anchor', 'middle').attr('font-size', '11px').attr('fill', '#6c757d')
    .text('balance');

  const line = d3.line()
    .x(d => x(d.month))
    .y(d => y(d.balance));

  const series = [
    { data: baselineData,          stroke: '#adb5bd', label: 'Baseline'   },
    { data: aData,                 stroke: '#0d6efd', label: 'Scenario A' },
    { data: bData,                 stroke: '#198754', label: 'Scenario B' },
  ];

  series.forEach(({ data, stroke }) => {
    if (!data || data.length < 2) return;
    svg.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', stroke)
      .attr('stroke-width', 2)
      .attr('d', line);
  });

  // Savings trajectory (dashed orange) + loan-start dot
  const hasSavings = savingsData && savingsData.length >= 2;
  if (hasSavings) {
    svg.append('path')
      .datum(savingsData)
      .attr('fill', 'none')
      .attr('stroke', '#fd7e14')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '4,3')
      .attr('d', line);
  }
  if (aData && aData.length >= 2) {
    svg.append('circle')
      .attr('cx', x(aData[0].month))
      .attr('cy', y(aData[0].balance))
      .attr('r', 4)
      .attr('fill', '#fd7e14');
  }

  const legend = svg.append('g').attr('transform', `translate(${iw - 96}, 4)`);
  let row = 0;
  series.forEach(({ data, stroke, label }) => {
    if (!data || data.length < 2) return;
    const y0 = row++ * 15;
    legend.append('line').attr('x1', 0).attr('x2', 14).attr('y1', y0 + 5).attr('y2', y0 + 5)
      .attr('stroke', stroke).attr('stroke-width', 2);
    legend.append('text').attr('x', 18).attr('y', y0 + 9)
      .attr('font-size', '11px').attr('fill', '#343a40').text(label);
  });
  if (hasSavings) {
    const y0 = row * 15;
    legend.append('line').attr('x1', 0).attr('x2', 14).attr('y1', y0 + 5).attr('y2', y0 + 5)
      .attr('stroke', '#fd7e14').attr('stroke-width', 1.5).attr('stroke-dasharray', '4,3');
    legend.append('circle').attr('cx', 7).attr('cy', y0 + 5).attr('r', 3).attr('fill', '#fd7e14');
    legend.append('text').attr('x', 18).attr('y', y0 + 9)
      .attr('font-size', '11px').attr('fill', '#343a40').text('Saving period');
  }
}

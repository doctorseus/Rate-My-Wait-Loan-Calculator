/* global d3 */

const MARGIN = { top: 25, right: 20, bottom: 45, left: 80 };
const TOTAL_HEIGHT = 280;
const IH = TOTAL_HEIGHT - MARGIN.top - MARGIN.bottom;

const COLORS = {
  'Baseline':    '#6c757d',
  'Scenario A':  '#0d6efd',
  'Scenario B':  '#198754',
};

export function renderComparisonChart(data) {
  const container = document.getElementById('comparison-chart');
  d3.select(container).selectAll('*').remove();

  const valid = data.filter(d => d.value !== null && isFinite(d.value));
  if (valid.length === 0) return;

  const iw = container.clientWidth - MARGIN.left - MARGIN.right;

  const svg = d3.select(container).append('svg')
    .attr('width', container.clientWidth)
    .attr('height', TOTAL_HEIGHT)
    .append('g')
    .attr('transform', `translate(${MARGIN.left},${MARGIN.top})`);

  const x = d3.scaleBand()
    .domain(valid.map(d => d.label))
    .range([0, iw])
    .padding(0.35);

  const yMax = d3.max(valid, d => d.value);
  const y = d3.scaleLinear()
    .domain([0, yMax * 1.08])
    .range([IH, 0]);

  svg.append('g')
    .attr('class', 'chart-axis')
    .attr('transform', `translate(0,${IH})`)
    .call(d3.axisBottom(x));

  svg.append('g')
    .attr('class', 'chart-axis')
    .call(d3.axisLeft(y).tickFormat(v => `${(v / 1000).toFixed(0)}k`));

  svg.append('text')
    .attr('transform', 'rotate(-90)')
    .attr('x', -IH / 2).attr('y', -65)
    .attr('text-anchor', 'middle').attr('font-size', '11px').attr('fill', '#6c757d')
    .text('total cost');

  svg.selectAll('.bar')
    .data(valid)
    .join('rect')
    .attr('class', 'bar')
    .attr('x', d => x(d.label))
    .attr('y', d => y(d.value))
    .attr('width', x.bandwidth())
    .attr('height', d => IH - y(d.value))
    .attr('fill', d => COLORS[d.label] ?? '#adb5bd')
    .attr('rx', 3);

  svg.selectAll('.bar-label')
    .data(valid)
    .join('text')
    .attr('class', 'bar-label')
    .attr('x', d => x(d.label) + x.bandwidth() / 2)
    .attr('y', d => y(d.value) - 6)
    .attr('text-anchor', 'middle')
    .attr('font-size', '11px')
    .attr('fill', '#343a40')
    .text(d => `${(d.value / 1000).toFixed(1)}k`);
}
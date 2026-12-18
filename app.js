const sample = `month,revenue,expenses
2026-01,18200,11900
2026-02,21600,13200
2026-03,19800,14600
2026-04,25400,15100
2026-05,27900,16400
2026-06,31500,17800`;
const $ = selector => document.querySelector(selector);
const money = cents => (cents / 100).toLocaleString('en-US', {
  style: 'currency', currency: 'USD', minimumFractionDigits: 0
});
function date(month, short = false) {
  return new Date(month + '-01T00:00:00').toLocaleDateString('en-US',
    short ? { month: 'short' } : { month: 'long', year: 'numeric' });
}

function render(csv, source) {
  const { rows, revenue, expenses, profit, margin } = report(csv);
  $('#source').textContent = source;
  $('#period').textContent = date(rows[0].month) +
    (rows.length > 1 ? ' – ' + date(rows.at(-1).month) : '') + '   ·   USD';
  $('#revenue').textContent = money(revenue);
  $('#expenses').textContent = money(expenses);
  $('#profit').textContent = money(profit);
  $('#margin').textContent = margin;
  const peak = Math.max(...rows.map(row => row.profit));
  const best = rows.filter(row => row.profit === peak).map(row => date(row.month));
  $('#insight').textContent = peak > 0
    ? `Net profit peaked at ${money(peak)} in ${best.join(', ')}.`
    : `No profitable months. ${rows.filter(row => row.profit < 0).length} of ${rows.length} months recorded a loss.`;

  const max = Math.max(1, ...rows.flatMap(row => [row.income, row.cost]));
  const unit = Math.max(1, 10 ** Math.floor(Math.log10(max / 4)));
  const step = Math.ceil(max / 4 / unit) * unit;
  const chart = $('#chart');
  chart.replaceChildren();
  for (let i = 0; i <= 4; i++) {
    const tick = document.createElement('div');
    tick.className = 'tick';
    tick.style.bottom = `${i * 25}%`;
    tick.textContent = money(i * step);
    chart.append(tick);
  }
  const body = $('tbody');
  body.replaceChildren();
  for (const row of rows) {
    const group = document.createElement('div');
    group.className = 'group';
    group.dataset.month = date(row.month, true);
    for (const value of [row.income, row.cost]) {
      const bar = document.createElement('i');
      bar.style.height = `${25 * value / step}%`;
      bar.title = money(value);
      group.append(bar);
    }
    chart.append(group);
    const tr = body.insertRow();
    for (const cell of [date(row.month), money(row.income), money(row.cost), money(row.profit)]) {
      tr.insertCell().textContent = cell;
    }
  }
}

$('#template').href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(sample);
$('#print').onclick = () => window.print();
$('#import').onclick = () => $('#file').click();
$('#file').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  try {
    if (file.size > 100000) throw Error('Choose a CSV smaller than 100 KB.');
    render(await file.text(), file.name);
    $('[role=alert]').textContent = '';
  } catch (error) {
    $('[role=alert]').textContent = `Import failed. ${error.message} The previous report is still shown.`;
  }
};
render(sample, 'Sample data');

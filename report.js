function report(csv) {
  const [header, ...lines] = csv.trim().split(/\r?\n/);
  if (header.toLowerCase() !== 'month,revenue,expenses' || !lines.length || lines.length > 12) {
    throw Error('Use the template with 1–12 monthly rows.');
  }
  const seen = new Set();
  let revenue = 0, expenses = 0;
  const rows = lines.map((line, i) => {
    const fields = line.split(',').map(value => value.trim().replace(/^"([^"]*)"$/, '$1'));
    const [month, sales, costs] = fields;
    const amount = /^\d{1,9}(\.\d{1,2})?$/;
    if (fields.length !== 3 || !/^[1-9]\d{3}-(0[1-9]|1[012])$/.test(month)
        || seen.has(month) || !amount.test(sales) || !amount.test(costs)) {
      throw Error(`Row ${i + 2}: use a unique YYYY-MM month and two nonnegative USD amounts as in the template.`);
    }
    seen.add(month);
    const income = Math.round(Number(sales) * 100);
    const cost = Math.round(Number(costs) * 100);
    revenue += income;
    expenses += cost;
    return { month, income, cost, profit: income - cost };
  });
  rows.sort((a, b) => a.month.localeCompare(b.month));
  const profit = revenue - expenses;
  const margin = revenue ? (100 * profit / revenue).toFixed(1) + '%' : '—';
  return { rows, revenue, expenses, profit, margin };
}

if (typeof module !== 'undefined') module.exports = { report };

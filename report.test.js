const assert = require('node:assert/strict');
const { report } = require('./report.js');
const header = 'month,revenue,expenses\n';
const result = report(header + '2026-02,0,1\n2026-01,2.10,0.20');
assert.equal(result.rows[0].month, '2026-01');
assert.equal(result.profit, 90);
assert.equal(result.margin, '42.9%');
assert.equal(report(header + '2026-01,0,2').margin, '—');
for (const invalid of ['', '2026-13,1,2', '2026-01,,2', '2026-01,1,2\n2026-01,2,3']) {
  assert.throws(() => report(header + invalid));
}

// Smallest thing that fails if the calendar parsing or the fallback breaks.
// Run: npm run test:contributions
import assert from 'node:assert/strict';

import { parseCalendar, parseTotal, summarise } from '../src/lib/contributions.ts';

const day = (date, level) =>
  `<td data-date="${date}" data-level="${level}" role="gridcell"></td>`;

// 14 days, oldest last in the source to prove the parser sorts.
const dates = Array.from({ length: 14 }, (_, i) => `2026-08-${String(i + 1).padStart(2, '0')}`);
const html = `
  <h2>1,234 contributions in the last year</h2>
  <table>${dates.map((d, i) => day(d, i % 5)).reverse().join('')}</table>
`;

assert.equal(parseTotal(html), 1234, 'reads the headline total through the comma');
assert.equal(parseTotal('<h2>no number here</h2>'), 0, 'missing total is 0, not NaN');

const days = parseCalendar(html);
assert.equal(days.length, 14);
assert.deepEqual(days[0], ['2026-08-01', 0], 'sorted oldest first regardless of source order');
assert.deepEqual(days.at(-1), ['2026-08-14', 3]);

const summary = summarise(html);
assert.equal(summary.total, 1234);
assert.equal(summary.totalDays, 14);
assert.equal(summary.activeDays, 11, 'level 0 days are not active');
assert.equal(summary.lastActive, '2026-08-14');
assert.equal(summary.weeks.length, 2, 'grouped into whole weeks');
assert.ok(
  summary.weeks.every((w) => w.length === 7),
  'no ragged week, which would break the grid columns',
);

// Every failure path must yield null so the hero falls back to the time zone.
assert.equal(summarise(''), null, 'empty response');
assert.equal(summarise('<html>GitHub is down</html>'), null, 'unparseable markup');
assert.equal(summarise(`<table>${day('2026-08-01', 1)}</table>`), null, 'too little data');

// A total that cannot be read falls back to counting active days, never 0.
const noTotal = summarise(`<table>${dates.map((d, i) => day(d, (i % 4) + 1)).join('')}</table>`);
assert.equal(noTotal.total, 14, 'falls back to the active-day count');

console.log('contributions: all checks passed');

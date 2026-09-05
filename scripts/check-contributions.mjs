// Smallest thing that fails if the calendar parsing or the fallback breaks.
// Run: npm run test:contributions
import assert from 'node:assert/strict';

import { parseCalendar, parseTotal, summarise } from '../src/lib/contributions.ts';

const day = (date, level, count, id = date) =>
  `<td data-date="${date}" id="${id}" data-level="${level}" role="gridcell"></td>` +
  `<tool-tip for="${id}">${count === 0 ? 'No' : count} contribution${count === 1 ? '' : 's'} on ${date}</tool-tip>`;

// 14 days, oldest last in the source to prove the parser sorts.
const dates = Array.from({ length: 14 }, (_, i) => `2026-08-${String(i + 1).padStart(2, '0')}`);
const html = `
  <h2>1,234 contributions in the last year</h2>
  <table>${dates.map((d, i) => day(d, i % 5, i % 5 === 0 ? 0 : (i % 5) * 4)).reverse().join('')}</table>
`;

assert.equal(parseTotal(html), 1234, 'reads the headline total through the comma');
assert.equal(parseTotal('<h2>no number here</h2>'), 0, 'missing total is 0, not NaN');
assert.equal(
  parseTotal('<tool-tip>7 contributions on August 2nd.</tool-tip>'),
  0,
  'a day tooltip is never mistaken for the year headline',
);

const days = parseCalendar(html);
assert.equal(days.length, 14);
assert.equal(days[0].date, '2026-08-01', 'sorted oldest first regardless of source order');
assert.equal(days[0].level, 0);
assert.equal(days[0].count, 0, 'a "No contributions" tooltip reads as 0');
assert.equal(days.at(-1).date, '2026-08-14');
assert.equal(days.at(-1).level, 3);
assert.equal(days.at(-1).count, 12, 'count is joined from the tooltip by cell id');

const summary = summarise(html);
assert.equal(summary.total, 1234);
assert.equal(summary.totalDays, 14);
assert.equal(summary.activeDays, 11, 'level 0 days are not active');
assert.equal(summary.lastActive, '2026-08-14');
assert.equal(summary.weeks.length, 2, 'grouped into whole weeks');
assert.ok(
  summary.weeks.flat().every((d) => typeof d.count === 'number' && d.date && 'level' in d),
  'every rendered day carries its date, level, and count',
);
assert.ok(
  summary.weeks.every((w) => w.length === 7),
  'no ragged week, which would break the grid columns',
);

// Every failure path must yield null so the hero falls back to the time zone.
assert.equal(summarise(''), null, 'empty response');
assert.equal(summarise('<html>GitHub is down</html>'), null, 'unparseable markup');
assert.equal(summarise(`<table>${day('2026-08-01', 1, 3)}</table>`), null, 'too little data');
assert.equal(
  summarise(`<table>${dates.slice(0, 10).map((d, i) => day(d, 1, 1)).join('')}</table>`).weeks.length,
  1,
  'a partial trailing week is dropped rather than rendered ragged',
);

// A total that cannot be read falls back to counting active days, never 0.
const noTotal = summarise(`<table>${dates.map((d, i) => day(d, 1, 2)).join('')}</table>`);
assert.equal(noTotal.total, 28, 'with no headline, totals the per-day counts');

console.log('contributions: all checks passed');

// Build-time fetch of the GitHub contribution calendar.
//
// github.com/users/<login>/contributions is public HTML and needs no token,
// so nothing secret ships in the bundle and the browser makes no request for
// this. The trade is that the data is only as fresh as the last deploy;
// schedule a rebuild if that matters.
//
// Every failure path returns null. The hero renders its time zone block
// instead, so a GitHub outage or a markup change degrades the page rather
// than breaking the build.

export type Contributions = {
  total: number;
  activeDays: number;
  totalDays: number;
  /** Most recent weeks, oldest first, each a run of 0-4 intensity levels. */
  weeks: number[][];
  lastActive: string | null;
};

const WEEKS = 12;

/** Pulls the date/level pairs out of the calendar markup, oldest first. */
export function parseCalendar(html: string): Array<[date: string, level: number]> {
  const days: Array<[string, number]> = [];
  const cell = /data-date="(\d{4}-\d{2}-\d{2})"[^>]*?data-level="(\d)"/g;
  for (const match of html.matchAll(cell)) {
    days.push([match[1], Number(match[2])]);
  }
  days.sort((a, b) => a[0].localeCompare(b[0]));
  return days;
}

/** Reads the "N contributions" headline. Returns 0 when it is not present. */
export function parseTotal(html: string): number {
  const match = html.match(/([\d,]+)\s*\n?\s*contributions/i);
  return match ? Number(match[1].replace(/,/g, '')) : 0;
}

export function summarise(html: string): Contributions | null {
  const days = parseCalendar(html);
  if (days.length < 7) return null;

  // Trim to whole weeks so the grid has no ragged first column.
  const recent = days.slice(-(WEEKS * 7));
  const weeks: number[][] = [];
  for (let index = 0; index < recent.length; index += 7) {
    weeks.push(recent.slice(index, index + 7).map(([, level]) => level));
  }

  const active = days.filter(([, level]) => level > 0);
  return {
    total: parseTotal(html) || active.length,
    activeDays: active.length,
    totalDays: days.length,
    weeks,
    lastActive: active.at(-1)?.[0] ?? null,
  };
}

export async function getContributions(login: string): Promise<Contributions | null> {
  try {
    const response = await fetch(`https://github.com/users/${login}/contributions`, {
      headers: { 'User-Agent': 'devfolio-astro build' },
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return null;
    return summarise(await response.text());
  } catch {
    return null;
  }
}

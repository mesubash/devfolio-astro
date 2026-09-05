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

export type Day = {
  date: string;
  level: number;
  count: number;
};

export type Contributions = {
  total: number;
  activeDays: number;
  totalDays: number;
  /** Weeks, oldest first, each a run of 7 days. */
  weeks: Day[][];
  lastActive: string | null;
};

const WEEKS = 53;

/**
 * Per-day counts live in a sibling <tool-tip for="..."> rather than on the
 * cell, so they are collected separately and joined on the cell id.
 */
function parseCounts(html: string): Map<string, number> {
  const counts = new Map<string, number>();
  const tip = /<tool-tip[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+)\s+contributions?/g;
  for (const [, id, value] of html.matchAll(tip)) {
    counts.set(id, value === 'No' ? 0 : Number(value.replace(/,/g, '')));
  }
  return counts;
}

/** Pulls one day out of each calendar cell, oldest first. */
export function parseCalendar(html: string): Day[] {
  const counts = parseCounts(html);
  const days: Day[] = [];

  for (const [tag] of html.matchAll(/<td\b[^>]*\bdata-date="\d{4}-\d{2}-\d{2}"[^>]*>/g)) {
    const date = tag.match(/data-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
    const level = Number(tag.match(/data-level="(\d)"/)?.[1] ?? 0);
    const id = tag.match(/\bid="([^"]+)"/)?.[1] ?? '';
    if (!date) continue;
    days.push({ date, level, count: counts.get(id) ?? 0 });
  }

  days.sort((a, b) => a.date.localeCompare(b.date));
  return days;
}

/**
 * Reads the year total from the headline. Anchored on "in the last year"
 * because every day tooltip also reads "N contributions", and matching one of
 * those would report a single day as the annual figure.
 */
export function parseTotal(html: string): number {
  const match = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
  return match ? Number(match[1].replace(/,/g, '')) : 0;
}

export function summarise(html: string): Contributions | null {
  const days = parseCalendar(html);
  if (days.length < 7) return null;

  // Trim to whole weeks so the grid has no ragged first column.
  const recent = days.slice(-(WEEKS * 7));
  const weeks: Day[][] = [];
  for (let index = 0; index + 7 <= recent.length; index += 7) {
    weeks.push(recent.slice(index, index + 7));
  }
  if (weeks.length === 0) return null;

  const active = days.filter((day) => day.level > 0);
  return {
    total: parseTotal(html) || active.reduce((sum, day) => sum + day.count, 0) || active.length,
    activeDays: active.length,
    totalDays: days.length,
    weeks,
    lastActive: active.at(-1)?.date ?? null,
  };
}

/**
 * Note on the numbers: this endpoint answers as an anonymous visitor, so it
 * only includes private-repository work when the profile has "Include private
 * contributions on my profile" turned on. With that off the graph is honest
 * but much sparser than the one the account owner sees while signed in.
 */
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

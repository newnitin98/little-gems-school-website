import type { EventCard } from "@/data/school";

/** Today's date as YYYY-MM-DD in Asia/Kolkata (en-CA locale yields ISO format). */
export function istTodayISO(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

/**
 * Splits events into upcoming (incl. ongoing) and past based on each event's
 * `endDate`, compared in Asia/Kolkata time. Upcoming events are returned in
 * chronological order; past events most-recent-first. Pure and data-driven —
 * add events in the data file and they classify automatically.
 */
export function splitEvents(
  events: EventCard[],
  today: string = istTodayISO(),
): { upcoming: EventCard[]; past: EventCard[] } {
  const sortKey = (event: EventCard) => event.startDate ?? event.endDate;

  const upcoming = events
    .filter((event) => event.endDate >= today)
    .sort((a, b) => sortKey(a).localeCompare(sortKey(b)));

  const past = events
    .filter((event) => event.endDate < today)
    .sort((a, b) => sortKey(b).localeCompare(sortKey(a)));

  return { upcoming, past };
}

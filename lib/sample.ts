// The sample timesheet on the home page. The crew and the hours are made up, and the page says so.
// Times are minutes after midnight. One start time can be read two ways, so it stays unset until the reader picks it.
export const LUNCH_MIN = 30;
export type Start = "7" | "9";
export const STARTS: Record<Start, number> = { "7": 7 * 60, "9": 9 * 60 };

const CREW = [
  { name: "Dave", start: 7 * 60, end: 15 * 60 + 30 },
  { name: "Luis", start: 7 * 60, end: 17 * 60 },
  { name: "Tim", start: null, end: 15 * 60 + 30 },
];

export type Row = { name: string; time: string; hours: number | null };

const clock = (min: number) => {
  const h = Math.floor(min / 60) % 12 || 12, m = min % 60;
  return m ? `${h}:${String(m).padStart(2, "0")}` : `${h}`;
};

// Hours are end minus start minus lunch. With no pick, Tim's hours and the total are null, never a guess.
export function timesheet(pick: Start | null): { rows: Row[]; total: number | null } {
  const rows = CREW.map(({ name, start, end }) => {
    const from = start ?? (pick ? STARTS[pick] : null);
    return { name, time: `${from === null ? "?" : clock(from)} – ${clock(end)}`, hours: from === null ? null : (end - from - LUNCH_MIN) / 60 };
  });
  const total = rows.reduce<number | null>((sum, r) => (sum === null || r.hours === null ? null : sum + r.hours), 0);
  return { rows, total };
}

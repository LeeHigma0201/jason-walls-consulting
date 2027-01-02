// The job sheet sample at /ai-paperwork/sample. Company, crew, customer and job are made up, and the page says so.
// Every finished line names the texts it came from. "11 something" stays unset until the reader picks a time.
export const NOTES = [
  "at parkers 12 example ln. got here 815",
  "hall bath fan dead, motor seized. swapped it. new one is 80 cfm",
  "gfci by kitchen sink wouldnt reset. replaced it, tested, trips n resets good",
  "used 1 fan 1 gfci couple wirenuts bout 6ft of duct",
  "btw panel cover missing 2 screws. only had 1 on me, put it in",
  "also open knockout left side of panel. plugged it. told her",
  "she asked about ev charger in garage. said youd call her",
  "done. out 11 something. didnt stop for lunch",
];

// `from` holds 1-based positions in NOTES.
export type Line = { text: string; from: number[] };
export type Group = { h: string; lines: Line[] };

export const CUSTOMER: Group[] = [
  { h: "Work done", lines: [
    { text: "Replaced the hall bathroom exhaust fan. The old motor had seized. The new fan is rated 80 CFM.", from: [2] },
    { text: "Replaced the GFCI outlet by the kitchen sink, which would not reset. The new one trips and resets.", from: [3] },
  ] },
  { h: "Also fixed at your electrical panel", lines: [
    { text: "Installed 1 of the 2 missing cover screws.", from: [5] },
    { text: "Plugged an open hole on the left side.", from: [6] },
  ] },
  { h: "Still open", lines: [
    { text: "1 panel cover screw is still missing.", from: [5] },
    { text: "We will call you about an EV charger in your garage.", from: [7] },
  ] },
];

export const OFFICE: Group[] = [
  { h: "To do", lines: [
    { text: "Call the Parkers about an EV charger.", from: [7] },
    { text: "Take them 1 panel cover screw.", from: [5] },
  ] },
  { h: "To bill", lines: [
    { text: "Exhaust fan, 80 CFM: 1", from: [2, 4] },
    { text: "GFCI outlet: 1", from: [3, 4] },
    { text: "Wire connectors: a couple", from: [4] },
    { text: "Duct: about 6 ft", from: [4] },
  ] },
];

export const ARRIVED = 8 * 60 + 15;
export const LEFT = ["11:15", "11:30", "11:45"] as const;
export type Left = (typeof LEFT)[number];

// No lunch was taken, so hours are the time left minus the time in. With no pick there are no hours, never a guess.
export function onSite(left: Left | null): number | null {
  if (!left) return null;
  const [h, m] = left.split(":").map(Number);
  return (h * 60 + m - ARRIVED) / 60;
}

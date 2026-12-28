import assert from "node:assert/strict";
import { test } from "node:test";
import { timesheet } from "../lib/sample.ts";

const hours = (t) => t.rows.map((r) => r.hours);

test("no total until the unclear time is picked", () => {
  const t = timesheet(null);
  assert.deepEqual(hours(t), [8, 9.5, null]);
  assert.equal(t.total, null);
  assert.equal(t.rows[2].time, "? – 3:30");
});

test("a 7 start gives 8 hours and 25.5 in total", () => {
  const t = timesheet("7");
  assert.deepEqual(hours(t), [8, 9.5, 8]);
  assert.equal(t.total, 25.5);
  assert.equal(t.rows[2].time, "7 – 3:30");
});

test("a 9 start gives 6 hours and 23.5 in total", () => {
  const t = timesheet("9");
  assert.deepEqual(hours(t), [8, 9.5, 6]);
  assert.equal(t.total, 23.5);
  assert.equal(t.rows[2].time, "9 – 3:30");
});

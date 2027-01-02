import assert from "node:assert/strict";
import { test } from "node:test";
import { CUSTOMER, LEFT, NOTES, OFFICE, onSite } from "../lib/job-sample.ts";

test("no hours until a leaving time is picked", () => {
  assert.equal(onSite(null), null);
  assert.deepEqual(LEFT.map(onSite), [3, 3.25, 3.5]);
});

test("every finished line points at a text that exists", () => {
  for (const { lines } of [...CUSTOMER, ...OFFICE])
    for (const { text, from } of lines) {
      assert.ok(from.length, text);
      for (const n of from) assert.ok(NOTES[n - 1], `${text}: text ${n}`);
    }
});

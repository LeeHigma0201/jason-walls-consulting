import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { CLIPS, GAMES } from "../lib/games.ts";
import { COURSES, COURSE_COUNT } from "../lib/courses.ts";

const dir = new URL("../public/games/", import.meta.url);
const file = (name) => existsSync(new URL(name, dir));

test("every game has its picture, and every clip its footage and first frame", () => {
  for (const g of GAMES) assert.ok(file(`tile-${g.key}.jpg`), g.key);
  for (const c of CLIPS) assert.ok(file(`${c.key}.mp4`) && file(`${c.key}-start.jpg`), c.key);
});

test("no picture is shipped that no page shows", () => {
  const used = new Set([...GAMES.map((g) => `tile-${g.key}.jpg`), ...CLIPS.flatMap((c) => [`${c.key}.mp4`, `${c.key}-start.jpg`])]);
  assert.deepEqual(readdirSync(dir).filter((f) => !f.startsWith(".") && !used.has(f)), []);
});

test("28 games, as the evidence file says, none listed twice", () => {
  assert.equal(GAMES.length, 28);
  assert.equal(new Set(GAMES.map((g) => g.href)).size, 28);
  assert.equal(new Set(GAMES.map((g) => g.key)).size, 28);
});

test("twelve different courses", () => {
  assert.equal(COURSE_COUNT, 12);
  assert.equal(new Set(COURSES.flatMap((c) => c.names)).size, 12);
});

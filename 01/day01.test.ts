import { describe, expect, test } from "bun:test";
import { readLines } from "lib";
import { solveFirst } from "./1";
import { solveSecond } from "./2";

const fixture = (name: string) => `${import.meta.dir}/${name}`;

describe("day 01 – part 1", () => {
  test.each([
    ["examples/1-example-for-186276.txt", 186276],
    // ["another-example.txt", 1234],
  ])("%s → %d", async (file, expected) => {
    expect(await solveFirst(readLines(fixture(file)))).toBe(expected);
  });

  test("inline input", async () => {
    // counts: 3→3, 2→2, 1→1, 9→1  → top 3 = 3*2*(1 or 9)
    expect(await solveFirst(["3", "3", "3", "2", "2", "1"])).toBe(6);
  });
});

describe("day 01 – part 2", () => {
  test.each([
    ["examples/2-example-for-193050.txt", 193050],
    // ["another-example.txt", 1234],
  ])("%s → %d", async (file, expected) => {
    expect(await solveSecond(readLines(fixture(file)))).toBe(expected);
  });
});
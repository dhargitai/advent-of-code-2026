import { describe, expect, test } from "bun:test";
import { readLines, casesFromFiles, casesFromFilesWithStringOutput } from "lib";
import { solveFirst } from "./1";
import { solveSecond } from "./2";

const fixture = (name: string) => `${import.meta.dir}/${name}`;
const currentDay = import.meta.dir.split('/').pop()

describe(`day ${currentDay} – part 1`, () => {
  const cases = casesFromFilesWithStringOutput("examples/1-example*-for-*.txt", import.meta.dir);
  test.each(cases)("%s → %s", async (file, expected) => {
    expect(await solveFirst(readLines(fixture(file)))).toBe(expected!);
  });
});

describe(`day ${currentDay} – part 2`, () => {
  const cases = casesFromFilesWithStringOutput("examples/2-example*-for-*.txt", import.meta.dir);
  test.each(cases)("%s → %s", async (file, expected) => {
    expect(await solveSecond(readLines(fixture(file)))).toBe(expected!);
  });
});

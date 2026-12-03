import { getArg, readLines } from "lib";

export async function solveSecond(
  lines: AsyncIterable<string> | Iterable<string>,
): Promise<number> {
  for await (const line of lines) {
  }

  return -1;
}

if (import.meta.main) {
  const currentDay = import.meta.dir.split("/").pop();
  const inputFile = getArg("input", `${currentDay}/input.txt`);
  console.log("solution:", await solveSecond(readLines(inputFile)));
}

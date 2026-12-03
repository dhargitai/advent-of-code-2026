import { getArg, readLines } from "lib";

export async function solveSecond(
  lines: AsyncIterable<string> | Iterable<string>,
): Promise<number> {
  const forest: Array<Array<number>> = [];

  let forestSize = 0;
  for await (const line of lines) {
    forestSize = line.length;
    forest.push([...line.matchAll(/#/g)].map((match) => match.index));
  }

  let squares = 0;

  for (let row = 0; row < forestSize - 1; row++) {
    for (let t = 0; t < forest[row]!.length; t++) {

      const distanceFromRowEnd = forestSize - forest[row]![t]! - 1;

      for (let j = 1; j <= distanceFromRowEnd; j++) {
        for (let k = 1; k < forestSize - distanceFromRowEnd; k++) {

          if (
            forest[row + k]?.includes(forest[row]![t]! + j) &&
            forest[row + k + j]?.includes(forest[row]![t]! + j - k) &&
            forest[row + j]?.includes(forest[row]![t]! - k)
          ) {
            squares++;
          }
        }
      }
    }
  }

  for (let row = 0; row < forest.length - 1; row++) {
    for (let j = 0; j < forest[row]!.length - 1; j++) {
      for (let k = j + 1; k < forest[row]!.length; k++) {
        const colOfTreeA = forest[row]![k]!;
        const colOfTreeB = forest[row]![j]!;
        const distance = colOfTreeA - colOfTreeB;
        if (
          forest[row + distance]?.includes(colOfTreeA) &&
          forest[row + distance]?.includes(colOfTreeB)
        ) {
          squares++;
        }
      }
    }
  }
  return squares;
}

if (import.meta.main) {
  const currentDay = import.meta.dir.split("/").pop();
  const inputFile = getArg("input", `${currentDay}/input.txt`);
  console.log("solution:", await solveSecond(readLines(inputFile)));
}

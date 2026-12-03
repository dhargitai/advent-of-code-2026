import { getArg, readLines } from "lib";

export async function solveFirst(
  lines: AsyncIterable<string> | Iterable<string>,
): Promise<number> {
  const forest: Array<Array<number>> = [];

  let numberOfColumns;
  for await (const line of lines) {
    numberOfColumns = line.length;
    forest.push([...line.matchAll(/#/g)].map((match) => match.index));
  }

  let squares = 0;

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
  console.log("solution:", await solveFirst(readLines(inputFile)));
}

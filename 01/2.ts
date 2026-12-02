import { getArg, readLines } from "lib";

export async function solveSecond(
  lines: AsyncIterable<string> | Iterable<string>,
): Promise<number> {
  const NUMBER_OF_MAXES = 3;
  const maxes = new Map<number, number>();

  for await (const line of lines) {
    const currentNumber = Number(line);
    maxes.set(currentNumber, (maxes.get(currentNumber) ?? 0) + 1);
  }

  return Array.from(maxes.entries())
    .sort(([, countA], [, countB]) => countA - countB)
    .slice(0, NUMBER_OF_MAXES)
    .reduce((product, entry) => {
      const [id] = entry;
      return product * id;
    }, 1);
}

if (import.meta.main) {
  const inputFile = getArg("input", "01/input.txt");
  console.log(await solveSecond(readLines(inputFile)));
}

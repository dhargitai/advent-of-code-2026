import { getArg, readLines } from "lib";

export async function solveFirst(lines: AsyncIterable<string> | Iterable<string>): Promise<number> {
  const NUMBER_OF_MAXES = 3
  const counts = new Map<number, number>()

  for await (const line of lines) {
    const currentNumber = Number(line)
    counts.set(currentNumber, (counts.get(currentNumber) ?? 0) + 1)
  }

  return Array.from(counts.entries())
    .sort(([, countA], [, countB]) => countB - countA)
    .slice(0, NUMBER_OF_MAXES)
    .reduce((product, [id]) => product * id, 1)
}

if (import.meta.main) {
  const inputFile = getArg("input", "01/input.txt")
  console.log(await solveFirst(readLines(inputFile)))
}
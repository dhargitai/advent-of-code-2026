import { readLines } from "lib";
import { parseArgs } from "util";

const { values } = parseArgs({
  args: Bun.argv,
  options: {
    input: {
      type: "string",
    },
  },
  strict: true,
  allowPositionals: true,
});

/* ************************ */

const NUMBER_OF_MAXES = 3
const maxes = new Map<number, number>()

const inputFile = values?.input ?? "01/input.txt"

for await (const line of readLines(inputFile)) {
  const currentNumber = Number(line)
  maxes.set(currentNumber, (maxes.get(currentNumber) ?? 0) + 1)
}

const productOfMaxes = Array.from(maxes.entries())
    .sort(([, countA], [, countB]) => countB - countA)
    .slice(0, NUMBER_OF_MAXES)
    .reduce((product, entry) => { const [id] = entry; return product * id }, 1)

console.log(productOfMaxes)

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
type Max = { theMaxNumber: number, count: number}
const maxes = new Array<Max>(NUMBER_OF_MAXES).fill({ theMaxNumber: 0, count: 0 })

console.log(maxes)

const inputFile = values?.input ?? "01/input.txt"

for await (const line of readLines(inputFile)) {
  console.log('\n\ncurrent line: ', line);

  const currentNumber = Number(line)

  maxes.sort((a, b) => a.theMaxNumber - b.theMaxNumber)

  console.log('current maxes: ', maxes);
  for (let index in maxes) {
    const { theMaxNumber } = maxes[index] as Max

    console.log('\tcurrent max: ', theMaxNumber, maxes[index]!.count);

    const maxesIncludesCurrentNumber = maxes.findIndex(aMax => aMax.theMaxNumber === currentNumber) !== -1

    if (currentNumber > theMaxNumber && !maxesIncludesCurrentNumber) {
        console.log('\toverwriting: ', theMaxNumber, 'with: ', currentNumber);
        maxes[index] = { theMaxNumber: currentNumber, count: 1 }
        break
    }

    if (currentNumber === theMaxNumber) {
        console.log('\tincrementing: ', theMaxNumber, 'from: ', maxes[index]!.count);
        maxes[index]!.count++
        break
    }
  }
}

console.log(maxes)

let total = 1;
for (const { theMaxNumber } of maxes) {
  total *= theMaxNumber;
}

console.log('product of max numbers: ', total)

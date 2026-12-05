import { getArg, readLines } from "lib";

export async function solveSecond(
  lines: AsyncIterable<string> | Iterable<string>,
): Promise<number> {
  let minimalPrefixLength = 0;
  let barcode = "";

  for await (const line of lines) {
    barcode += line;
  }
  
  let prefix: Array<string>;

  for (let i = 1; i <= barcode.length; i++) {
    prefix = new Array(i)
    let isValid = true

    for (let j = 0; j < barcode.length; j++) {
      if (barcode[j] === '?') continue

      const prefixPosition = j % prefix.length

      if (prefix[prefixPosition] === undefined) {
        prefix[prefixPosition] = barcode[j]!
      } else if (prefix[prefixPosition] !== barcode[j]) {
        isValid = false
        break
      }
    }

    if (isValid) {
      minimalPrefixLength = prefix.length
      break
    }
  }

  return minimalPrefixLength;
}

if (import.meta.main) {
  const currentDay = import.meta.dir.split("/").pop();
  const inputFile = getArg("input", `${currentDay}/input.txt`);
  console.log("solution:", await solveSecond(readLines(inputFile)));
}

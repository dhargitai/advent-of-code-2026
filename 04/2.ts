import { getArg, readLines } from "lib";

export async function solveSecond(
  lines: AsyncIterable<string> | Iterable<string>,
): Promise<number> {
  let minimalPrefixLength = 0;
  let barcode = "";

  for await (const line of lines) {
    barcode += line;
  }

  const nonWildcardMatches = barcode.matchAll(/[^?]/g);
  const nonWildcardIndexes = [...nonWildcardMatches].map(
    (match) => match.index,
  );
  const nonWildcardCharacters = Array.from(
    new Set([...nonWildcardMatches].map((match) => match[0])),
  );
  let prefix = "";

  for (let i = 1; i <= barcode.length; i++) {
    if (minimalPrefixLength > 0) break;
    prefix = barcode.slice(0, i);

    if (prefix.includes("?")) {
      const variations = generateVariations(prefix, nonWildcardCharacters);

      for (const variation of variations) {
        let isValid = true;

        for (const nonWildcardIndex of nonWildcardIndexes) {
          if (
            barcode[nonWildcardIndex] !==
            variation[nonWildcardIndex % variation.length]
          ) {
            isValid = false;
            break;
          }
        }

        if (isValid) {
          minimalPrefixLength = variation.length;
          break;
        }
      }
    } else {
      let isValid = true;

      for (const nonWildcardIndex of nonWildcardIndexes) {
        if (
          barcode[nonWildcardIndex] !== prefix[nonWildcardIndex % prefix.length]
        ) {
          isValid = false;
          break;
        }
      }

      if (isValid) {
        minimalPrefixLength = prefix.length;
      }
    }
  }

  return minimalPrefixLength;
}

function generateVariations(theString: string, pool: Array<string>) {
  const results: Array<string> = [];

  function backtrack(workString: string) {
    const freeSpaces = [...workString.matchAll(/[?]/g)];
    if (freeSpaces.length === 0) {
      for (const letter of pool) {
        if (!workString.includes(letter)) {
          return;
        }
      }
      results.push(workString);
      return;
    }

    for (const letter of pool) {
      const withNewValue =
        workString.slice(0, freeSpaces[0]!.index) +
        letter +
        workString.slice(freeSpaces[0]!.index + 1);
      backtrack(withNewValue);
    }
  }

  backtrack(theString);

  return results;
}

function isMatching(prefix: string, wholeString: string) {
  const repeatedPrefix = prefix.repeat(
    Math.ceil(wholeString.length / prefix.length),
  );
  for (const interestingIndex of [...wholeString.matchAll(/[^?]/g)].map(
    (match) => match.index,
  )) {
    if (repeatedPrefix[interestingIndex] !== wholeString[interestingIndex]) {
      return false;
    }
  }
  return true;
}

if (import.meta.main) {
  const currentDay = import.meta.dir.split("/").pop();
  const inputFile = getArg("input", `${currentDay}/input.txt`);
  console.log("solution:", await solveSecond(readLines(inputFile)));
}

import { getArg, readLines } from "lib";

export async function solveFirst(
  lines: AsyncIterable<string> | Iterable<string>,
): Promise<number> {
  let sumOfInstructions = 0;

  for await (const line of lines) {
    const chars = Array.from(
      new Set([...line.matchAll(/[^?]/g)].map((match) => match[0])),
    );

    if (chars.length < 2) {
      sumOfInstructions += 1;
      continue;
    }

    for (let i = chars.length; i < line.length; i++) {
      const linePrefix = line.slice(0, i);
      if (linePrefix.includes("?")) {
        const possibleLetters = Array.from(
          new Set(chars).difference(
            new Set([...linePrefix.matchAll(/[^?]/g)].map((match) => match[0])),
          ),
        );

        const variations = generateVariations(linePrefix, possibleLetters);

        let foundMatching = false;
        for (const variation of variations) {
          if (isMatching(variation, line)) {
            sumOfInstructions += variation.length;
            foundMatching = true;
            break;
          }
        }
        if (foundMatching) {
          break;
        }
      } else {
        if (isMatching(linePrefix, line)) {
          sumOfInstructions += linePrefix.length;
          break;
        }
      }
    }
  }

  return sumOfInstructions;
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
  console.log("solution:", await solveFirst(readLines(inputFile)));
}

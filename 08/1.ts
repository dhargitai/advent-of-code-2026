import { getArg, readLines } from "lib";

export async function solveFirst(
  lines: AsyncIterable<string> | Iterable<string>,
): Promise<string> {
  let seed = ''
  let passwordStart = 0
  let passwordLength = 0
  for await (const line of lines) {
    if (line.includes('Seed: ')) seed = line.split('Seed: ')[1]!
    if (line.includes('Password start: ')) passwordStart = Number(line.split('Password start: ')[1]!)
    if (line.includes('Password length: ')) passwordLength = Number(line.split('Password length: ')[1]!)
  }

  function reverse(s: string): string {
    return [...s].reverse().join('')
  }

  let pass = seed
  let i = 0
  while (pass.length < (passwordStart + passwordLength - 1)) {
    pass += reverse(pass.substring(i, i + (i + 1)))
    i++
  }

  return pass.substring(passwordStart - 1, passwordStart + passwordLength - 1);
}

if (import.meta.main) {
  const currentDay = import.meta.dir.split("/").pop();
  const inputFile = getArg("input", `${currentDay}/input.txt`);
  console.log("solution:", await solveFirst(readLines(inputFile)));
}

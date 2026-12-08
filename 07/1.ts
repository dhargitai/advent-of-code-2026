import { getArg, readLines } from "lib";
import { Node, type NodeMap } from "./lib.07.1";

export async function solveFirst(
  lines: AsyncIterable<string> | Iterable<string>,
): Promise<string> {
  const nodeMap: NodeMap = new Map();

  for await (const line of lines) {
    const id = line.split(" is ")[0]!;
    nodeMap.set(id, Node.create(line));
  }
  
  const SHOVEL_ID = "SHOVEL";
  const shovel = nodeMap.get(SHOVEL_ID);
  const shovelCoordinates = shovel!.resolve(nodeMap)!

  return `${shovelCoordinates.i},${shovelCoordinates.j}`;
}

if (import.meta.main) {
  const currentDay = import.meta.dir.split("/").pop();
  const inputFile = getArg("input", `${currentDay}/input.txt`);
  console.log("solution:", await solveFirst(readLines(inputFile)));
}

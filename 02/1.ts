import { getArg, readLines, shiftStartToEnd } from "lib";

export async function solveFirst(
  lines: AsyncIterable<string> | Iterable<string>,
): Promise<number> {
  let waypoints = "";
  for await (const line of lines) {
    waypoints = line;
  }

  const WP_TYPES = "roygbv";
  const typesWithNeighbors = new Map<string, string>();

  for (let s of WP_TYPES) {
    typesWithNeighbors.set(
      s,
      shiftStartToEnd(WP_TYPES, WP_TYPES.indexOf(s) + 1),
    );
  }

  function getDistanceBetween(
    currentWaypoint: string,
    nextWaypoint: string,
  ): number {
    const neighbors = typesWithNeighbors.get(currentWaypoint);
    return neighbors!.indexOf(nextWaypoint) + 1;
  }

  let distance = getDistanceBetween(
    WP_TYPES[0] as string,
    waypoints[0] as string,
  );

  for (let i = 0; i < waypoints!.length - 1; i++) {
    const currentWaypoint = waypoints[i] as string;
    const nextWaypoint = waypoints[i + 1] as string;

    distance += getDistanceBetween(currentWaypoint, nextWaypoint);
  }

  return distance;
}

if (import.meta.main) {
  const inputFile = getArg("input", "02/input.txt");
  console.log("distance:", await solveFirst(readLines(inputFile)));
}

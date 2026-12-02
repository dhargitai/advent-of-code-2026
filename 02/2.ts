import { getArg, readLines, shiftStartToEnd } from "lib";

const inputFile = getArg("input", "02/input.txt");

let waypoints = "";
for await (const line of readLines(inputFile)) {
  waypoints = line;
}

const WP_TYPES = "roygbv";
const typesWithNeighbors = new Map<string, string>();

for (let s of WP_TYPES) {
  typesWithNeighbors.set(s, shiftStartToEnd(WP_TYPES, WP_TYPES.indexOf(s) + 1));
}

function getDistanceBetween(
  currentWaypoint: string,
  nextWaypoint: string,
): number {
  const neighbors = typesWithNeighbors.get(currentWaypoint);
  return neighbors!.indexOf(nextWaypoint) + 1;
}

function exchangeCharsAt(theString: string, index1: number, index2: number) {
  return (
    theString.slice(0, index1) +
    theString[index2] +
    theString.slice(index1 + 1, index2) +
    theString[index1] +
    theString.slice(index2 + 1)
  );
}

let distance = 0;
let currentWaypoint = "r";

for (let i = 0; i < waypoints.length; i++) {
  const neighbors = typesWithNeighbors.get(currentWaypoint) as string;

  for (let j = neighbors.length - 1; j >= 0; j--) {
    const possibleFarthestPoint = neighbors[j] as string;
    if (possibleFarthestPoint === waypoints[i]) {
      break;
    }

    const indexOfPossibleFarthestPointInSlice = waypoints
      .slice(i)
      .indexOf(possibleFarthestPoint);

    if (indexOfPossibleFarthestPointInSlice !== -1) {
      waypoints = exchangeCharsAt(
        waypoints,
        i,
        i + indexOfPossibleFarthestPointInSlice,
      );
      break;
    }
  }

  distance += getDistanceBetween(currentWaypoint, waypoints[i] as string);
  currentWaypoint = waypoints[i] as string;
}

console.log("distance:", distance);

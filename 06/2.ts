import { getArg, Graph, readLines } from "lib";
import type { CoordinateMap, Coordinate } from "./lib.06.2";
import { calculateOffsets, rotate90, flip } from "./lib.06.2";

export async function solveSecond(
  lines: AsyncIterable<string> | Iterable<string>,
): Promise<string> {
  const graph = new Graph<number>();

  for await (const line of lines) {
    const [node, neighbors] = line.split("-");
    graph.addNode(Number(node!));
    for (const neighbor of neighbors!.split(",")) {
      graph.addNode(Number(neighbor!));
      graph.addEdge(Number(node), Number(neighbor));
    }
  }

  const [corner1, corner2, corner3, corner4] = [
    ...graph.getNodes().entries(),
  ].filter((entry) => entry[1].size === 2);

  const distancesFromCorner1 = graph.breadthFirstSearch(corner1![0]);
  const distanceOfCorner1and2 = [...distancesFromCorner1.values()].find(
    (value) => value.node === corner2![0],
  );
  const distanceOfCorner1and3 = [...distancesFromCorner1.values()].find(
    (value) => value.node === corner3![0],
  );
  const distanceOfCorner1and4 = [...distancesFromCorner1.values()].find(
    (value) => value.node === corner4![0],
  );
  const widthOfGrid =
    Math.min(distanceOfCorner1and2!.distance, distanceOfCorner1and3!.distance) +
    1;

  const matrix = new Array<Array<number>>(widthOfGrid);
  for (let i = 0; i < matrix.length; i++)
    matrix[i] = new Array<number>(widthOfGrid);

  const [closerCorner1, closerCorner2] = [
    distanceOfCorner1and2,
    distanceOfCorner1and3,
    distanceOfCorner1and4,
  ].filter((corner) => corner!.distance === widthOfGrid - 1);
  const farCorner = [
    distanceOfCorner1and2,
    distanceOfCorner1and3,
    distanceOfCorner1and4,
  ].find((corner) => corner!.distance > widthOfGrid - 1);

  matrix[0]![0] = [...distancesFromCorner1.values()][0]!.node;

  const distancesFromFarCorner = graph.breadthFirstSearch(farCorner!.node);
  matrix[widthOfGrid - 1]![widthOfGrid - 1] = farCorner!.node;

  const sideNodes = [...graph.getNodes().entries()].filter(
    (entry) => entry[1].size === 3,
  );
  const sideLineFilter = (value: { node: number; distance: number }) => {
    return (
      value.distance <= widthOfGrid - 1 &&
      sideNodes.findIndex((entry) => entry[0] === value.node) !== -1
    );
  };
  const firstRowAndColumnNodes = [...distancesFromCorner1.values()].filter(
    sideLineFilter,
  );
  const lastRowAndColumnNodes = [...distancesFromFarCorner.values()].filter(
    sideLineFilter,
  );

  const distancesFromCloserCorner1 = [
    ...graph.breadthFirstSearch(closerCorner1!.node),
  ];
  const sideLineDistancesFromCloserCorner1 =
    distancesFromCloserCorner1.filter(sideLineFilter);
  matrix[0]![widthOfGrid - 1] = [
    ...distancesFromCloserCorner1.values(),
  ][0]!.node;

  const distancesFromCloserCorner2 = [
    ...graph.breadthFirstSearch(closerCorner2!.node),
  ];
  matrix[widthOfGrid - 1]![0] = [
    ...distancesFromCloserCorner2.values(),
  ][0]!.node;

  for (let i = 0; i < firstRowAndColumnNodes.length; i++) {
    const node = firstRowAndColumnNodes[i]!.node;
    if (
      sideLineDistancesFromCloserCorner1.findIndex(
        (entry) => entry.node === node,
      ) !== -1
    ) {
      matrix[0]![firstRowAndColumnNodes[i]!.distance] = node;
    } else {
      matrix[firstRowAndColumnNodes[i]!.distance]![0] = node;
    }
  }

  for (let i = 0; i < lastRowAndColumnNodes.length; i++) {
    const node = lastRowAndColumnNodes[i]!.node;
    if (
      sideLineDistancesFromCloserCorner1.findIndex(
        (entry) => entry.node === node,
      ) !== -1
    ) {
      matrix[widthOfGrid - 1 - lastRowAndColumnNodes[i]!.distance]![
        widthOfGrid - 1
      ] = node;
    } else {
      matrix[widthOfGrid - 1]![
        widthOfGrid - 1 - lastRowAndColumnNodes[i]!.distance
      ] = node;
    }
  }

  graph.breadthFirstTraverse(corner1![0], (node, distance, neighbors) => {
    if (neighbors.size < 4) return;

    const neighborList = [...neighbors.values()];

    let knownNeighbor1;
    let knownNeighbor2;
    for (const nb of neighborList) {
      for (let i = 0; i < widthOfGrid - 1; i++) {
        for (let j = 0; j < widthOfGrid - 1; j++) {
          if (matrix[i]![j] === nb) {
            if (!knownNeighbor1) knownNeighbor1 = { i, j, node: nb };
            else knownNeighbor2 = { i, j, node: nb };
          }
        }
      }
    }

    if (knownNeighbor1 && knownNeighbor2) {
      const newRowPlace = Math.max(knownNeighbor1!.i, knownNeighbor2!.i);
      const newColPlace = Math.max(knownNeighbor1!.j, knownNeighbor2!.j);
      matrix[newRowPlace]![newColPlace] = node;
    }
  });

  const coordinateMap: CoordinateMap = new Map();

  for (let i = 0; i < widthOfGrid; i++) {
    for (let j = 0; j < widthOfGrid; j++) {
      coordinateMap.set(matrix[i]![j]!, { i, j });
    }
  }

  /* For big input */
  const targetCoordinate1: Coordinate = { i: 47, j: 30 };
  const targetCoordinate2: Coordinate = { i: 29, j: 59 };
  const targetCoordinate3: Coordinate = { i: 56, j: 35 };

  /* For example1 input */
  /* const targetCoordinate1: Coordinate = { i: 11, j: 20 };
  const targetCoordinate2: Coordinate = { i: 10, j: 22 };
  const targetCoordinate3: Coordinate = { i: 12, j: 20 }; */

  let foundOrientation = false;
  let newCoordinateMap = coordinateMap;
  let offsets;
  for (const action of [
    rotate90,
    rotate90,
    rotate90,
    rotate90,
    flip,
    rotate90,
    rotate90,
    rotate90,
  ]) {
    newCoordinateMap = action(newCoordinateMap);
    offsets = calculateOffsets(newCoordinateMap, [
      targetCoordinate1,
      targetCoordinate2,
      targetCoordinate3,
    ]);

    if (
      offsets[0]?.i === offsets[1]?.i &&
      offsets[0]?.i === offsets[2]?.i &&
      offsets[0]?.j === offsets[1]?.j &&
      offsets[0]?.j === offsets[2]?.j
    ) {
      foundOrientation = true;
      break;
    }
  }
  if (!foundOrientation) {
    throw new Error(
      `The given target coordinate placement is not possible for ID 1, 2, and 3:\n${JSON.stringify([targetCoordinate1, targetCoordinate2, targetCoordinate3])}`,
    );
  }

  /* Adjusting offset */
  const adjustingOffset = offsets![0];
  newCoordinateMap.forEach((coordinate, node) => {
    newCoordinateMap.set(node, {
      i: coordinate.i + adjustingOffset!.i,
      j: coordinate.j + adjustingOffset!.j,
    });
  });

  /* Example input solution */
  // console.log(`Solution: ${JSON.stringify(newCoordinateMap.get(7))}`)

  /* Big input solution */
  const solution = newCoordinateMap.get(2026);

  return `${solution!.i},${solution!.j}`;
}

if (import.meta.main) {
  const currentDay = import.meta.dir.split("/").pop();
  const inputFile = getArg("input", `${currentDay}/input.txt`);
  console.log("solution:", await solveSecond(readLines(inputFile)));
}

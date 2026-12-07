import { getArg, Graph, readLines } from "lib";

export async function solveFirst(
  lines: AsyncIterable<string> | Iterable<string>,
): Promise<number> {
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
  const widthOfGrid = Math.min(
    distanceOfCorner1and2!.distance,
    distanceOfCorner1and3!.distance,
  );

  let farthestCornerFromCorner1 = distanceOfCorner1and2;
  for (const corner of [distanceOfCorner1and3, distanceOfCorner1and4]) {
    if (corner!.distance > farthestCornerFromCorner1!.distance) {
      farthestCornerFromCorner1 = corner;
    }
  }

  const [halfPointOfEdge1, halfPointOfEdge2] = [
    ...graph.getNodes().entries(),
  ].filter((entry) => {
    const numberOfEdges = entry[1].size;
    const nodesAtHalfwayFromCorner1 = [...distancesFromCorner1.values()]
      .filter((value) => value.distance === widthOfGrid / 2)
      .map((entry) => entry.node);
    return numberOfEdges === 3 && nodesAtHalfwayFromCorner1.includes(entry[0]);
  });

  const halfDistancesFromFarthestCorner = graph.breadthFirstSearch(
    farthestCornerFromCorner1!.node,
    widthOfGrid / 2,
  );

  const [halfPointOfEdge3, _] = [...graph.getNodes().entries()].filter(
    (entry) => {
      const numberOfEdges = entry[1].size;
      const nodesAtHalfwayFromFarthestCorner = [
        ...halfDistancesFromFarthestCorner.values(),
      ]
        .filter((value) => value.distance === widthOfGrid / 2)
        .map((entry) => entry.node);
      return (
        numberOfEdges === 3 &&
        nodesAtHalfwayFromFarthestCorner.includes(entry[0])
      );
    },
  );

  const halfDistancesFromHalfPointOfEdge3 = new Set(
    graph
      .breadthFirstSearch(halfPointOfEdge3![0], widthOfGrid / 2)
      .values()
      .map((value) => value.node),
  );

  const halfDistancesFromHalfPointOfEdge1 = new Set(
    graph
      .breadthFirstSearch(halfPointOfEdge1![0], widthOfGrid / 2)
      .values()
      .map((value) => value.node),
  );

  const intersectOf3and1 = halfDistancesFromHalfPointOfEdge3.intersection(
    halfDistancesFromHalfPointOfEdge1,
  );

  if (intersectOf3and1.size === 1) {
    return [...intersectOf3and1.values()][0] as number;
  }

  const halfDistancesFromHalfPointOfEdge2 = new Set(
    graph
      .breadthFirstSearch(halfPointOfEdge2![0], widthOfGrid / 2)
      .values()
      .map((value) => value.node),
  );
  const intersectOf3and2 = halfDistancesFromHalfPointOfEdge3.intersection(
    halfDistancesFromHalfPointOfEdge2,
  );
  return [...intersectOf3and2.values()][0] as number;
}

if (import.meta.main) {
  const currentDay = import.meta.dir.split("/").pop();
  const inputFile = getArg("input", `${currentDay}/input.txt`);
  console.log("solution:", await solveFirst(readLines(inputFile)));
}

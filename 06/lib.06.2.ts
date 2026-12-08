export type Coordinate = { i: number; j: number };
export type CoordinateMap = Map<number, Coordinate>;

export function calculateOffsets(
  coordinateMap: CoordinateMap,
  [targetCoordinate1, targetCoordinate2, targetCoordinate3]: Coordinate[],
): Array<Coordinate> {
  const nodeId1 = coordinateMap.get(1)!;
  const nodeId2 = coordinateMap.get(2)!;
  const nodeId3 = coordinateMap.get(3)!;

  const targetOffset1 = {
    i: targetCoordinate1!.i - nodeId1.i,
    j: targetCoordinate1!.j - nodeId1.j,
  };
  const targetOffset2 = {
    i: targetCoordinate2!.i - nodeId2.i,
    j: targetCoordinate2!.j - nodeId2.j,
  };
  const targetOffset3 = {
    i: targetCoordinate3!.i - nodeId3.i,
    j: targetCoordinate3!.j - nodeId3.j,
  };

  return [targetOffset1, targetOffset2, targetOffset3];
}

export function flip(coordinateMap: CoordinateMap): CoordinateMap {
  const newCoordinateMap = new Map(coordinateMap);
  newCoordinateMap.forEach((coordinate, node) => {
    newCoordinateMap.set(node, { i: -coordinate.i, j: coordinate.j });
  });
  return newCoordinateMap;
}

export function rotate90(coordinateMap: CoordinateMap): CoordinateMap {
  const newCoordinateMap = new Map(coordinateMap);
  newCoordinateMap.forEach((coordinate, node) => {
    newCoordinateMap.set(node, { i: -coordinate.j, j: coordinate.i });
  });
  return newCoordinateMap;
}

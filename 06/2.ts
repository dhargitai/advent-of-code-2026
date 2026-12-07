import { getArg, Graph, readLines } from "lib";

export async function solveSecond(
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
  const widthOfGrid =
    Math.min(distanceOfCorner1and2!.distance, distanceOfCorner1and3!.distance) +
    1;

  const matrix = new Array<Array<number>>(widthOfGrid);
  for (let i = 0; i < matrix.length; i++) matrix[i] = new Array<number>(widthOfGrid);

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

  matrix[0]![0] = [...distancesFromCorner1.values()][0]!.node

  const distancesFromFarCorner = graph.breadthFirstSearch(farCorner!.node);
  matrix[widthOfGrid - 1]![widthOfGrid - 1] = farCorner!.node

  const sideNodes = [...graph.getNodes().entries()].filter(
    (entry) => entry[1].size === 3,
  );
  const sideLineFilter = (value: { node: number, distance: number }) => {
      return (
        value.distance <= widthOfGrid - 1 &&
        sideNodes.findIndex((entry) => entry[0] === value.node) !== -1
      );
    }
  const firstRowAndColumnNodes = [...distancesFromCorner1.values()].filter(sideLineFilter);
  const lastRowAndColumnNodes = [...distancesFromFarCorner.values()].filter(sideLineFilter);

  const distancesFromCloserCorner1 = [...graph.breadthFirstSearch(
    closerCorner1!.node,
  )]
  const sideLineDistancesFromCloserCorner1 = distancesFromCloserCorner1.filter(sideLineFilter);
  matrix[0]![widthOfGrid - 1] = [...distancesFromCloserCorner1.values()][0]!.node

  const distancesFromCloserCorner2 = [...graph.breadthFirstSearch(
    closerCorner2!.node,
  )]
  matrix[widthOfGrid - 1]![0] = [...distancesFromCloserCorner2.values()][0]!.node

  console.log('firstRowAndColumnNodes', firstRowAndColumnNodes)
  console.log('lastRowAndColumnNodes', lastRowAndColumnNodes)
  console.log('distancesFromCloserCorner1', distancesFromCloserCorner1)



  for (let i = 0; i < firstRowAndColumnNodes.length; i++) {
    const node = firstRowAndColumnNodes[i]!.node
    if (sideLineDistancesFromCloserCorner1.findIndex(entry => entry.node === node) !== -1) {
      matrix[0]![firstRowAndColumnNodes[i]!.distance] = node
    } else {
      matrix[firstRowAndColumnNodes[i]!.distance]![0] = node
    }
  }

  for (let i = 0; i < lastRowAndColumnNodes.length; i++) {
    const node = lastRowAndColumnNodes[i]!.node
    if (sideLineDistancesFromCloserCorner1.findIndex(entry => entry.node === node) !== -1) {
      matrix[widthOfGrid - 1 - lastRowAndColumnNodes[i]!.distance]![widthOfGrid - 1] = node
    } else {
      matrix[widthOfGrid - 1]![widthOfGrid - 1 - lastRowAndColumnNodes[i]!.distance] = node
    }
  }

  console.log('matrix', matrix)

  graph.breadthFirstTraverse(corner1![0], (node, distance, neighbors) => {
    if (neighbors.size < 4) return

    const neighborList = [...neighbors.values()]
    
    console.log(`\n\nmost nezzuk: ${node}`)
    console.log(`szomszedai: ${neighborList}`)

    let knownNeighbor1
    let knownNeighbor2
    for (const nb of neighborList) {
      for (let i = 0; i < widthOfGrid - 1; i++) {
        for (let j = 0; j < widthOfGrid - 1; j++) {
          if (matrix[i]![j] === nb) {
            if (!knownNeighbor1) knownNeighbor1 = { i, j, node: nb }
            else knownNeighbor2 = { i, j, node: nb }
          }
        }
      }
    }

    console.log(`knownNeighbor1: ${JSON.stringify(knownNeighbor1, null, 2)}`)
    console.log(`knownNeighbor2: ${JSON.stringify(knownNeighbor2, null, 2)}`)

    if (knownNeighbor1 && knownNeighbor2) {
      const newRowPlace = Math.max(knownNeighbor1!.i, knownNeighbor2!.i)
      const newColPlace = Math.max(knownNeighbor1!.j, knownNeighbor2!.j)
      console.log(`tehat betesszuk i: ${newRowPlace}, j: ${newColPlace} pozicioba`)
      matrix[newRowPlace]![newColPlace] = node
    }

    
  });
  
  console.log('matrix2', matrix)






  /* 
  
  0,0 -bol felepitem a szomszedsagi listajat
leszurom csak azokat, ahol edge=3 és distance max L
    mert ezek lesznek a felső él és az 0. indexű oszlop

ugyanigy megcsinalom ezeket az el-szomszedsagi listakat (0,L)-re, (L,0)-ra, és (L,L)-re

(0,0)-ból kiinduló minden n él node-ra, i=1..L-1 index:
    if (0,L) listája tartalmazza n node-ot L-i távolsággal, akkor n = (0, i)
    else n = (i, 0)

  */

  return -1;
}

if (import.meta.main) {
  const currentDay = import.meta.dir.split("/").pop();
  const inputFile = getArg("input", `${currentDay}/input.txt`);
  console.log("solution:", await solveSecond(readLines(inputFile)));
}

/* 

4--9--2
|  |  |
1--6--5
|  |  |
3--8--7


1->(3, 4, 6)
2->(5, 9)
3->(1, 8)
4->(1, 9)
5->(2, 6, 7)
6->(1, 5, 8, 9)
7->(5, 8)
8->(3, 6, 7)
9->(2, 4, 6)


sarkokat már tudom.

igy a max vizszintes/fuggoleges tavolsagot is, L (alabbi peldaban 4)

elso sarok mondjuk (0, 0)
valamelyik kozelebbi sarok (0, L)
masik kozeli (L, 0)
a harmadik (L, L)

FONTOS, a mátrix reprezentációban 0-tol indul az index, 0-L az 5 elemű tömb, mert L+1 elem van


4-- 9---2---10--21
|   |   |   |   |
1-- 6---5---12--13
|   |   |   |   |
3-- 8---7---22--24
|   |   |   |   |
25--20--19--14--16
|   |   |   |   |
18--11--15--23--17


(0,0)  --  ( , )  --  ( , )  --  ( , )  --  (0,L)
  |          |          |          |          |
( , )  --  ( , )  --  ( , )  --  ( , )  --  ( , )
  |          |          |          |          |
( , )  --  ( , )  --  ( , )  --  ( , )  --  ( , )
  |          |          |          |          |
( , )  --  ( , )  --  ( , )  --  ( , )  --  ( , )
  |          |          |          |          |
(L,0)  --  ( , )  --  ( , )  --  ( , )  --  (L,L)


0,0 -bol felepitem a szomszedsagi listajat
leszurom csak azokat, ahol edge=3 és distance max L
    mert ezek lesznek a felső él és az 0. indexű oszlop

ugyanigy megcsinalom ezeket az el-szomszedsagi listakat (0,L)-re, (L,0)-ra, és (L,L)-re

(0,0)-ból kiinduló minden n él node-ra, i=1..L-1 index:
    if (0,L) listája tartalmazza n node-ot L-i távolsággal, akkor n = (0, i)
    else n = (i, 0)

    ekkor:

(0,0)  --  (0,1)  --  (0,2)  --  (0,3)  --  (0,L)
  |          |          |          |          |
(1,0)  --  ( , )  --  ( , )  --  ( , )  --  ( , )
  |          |          |          |          |
(2,0)  --  ( , )  --  ( , )  --  ( , )  --  ( , )
  |          |          |          |          |
(3,0)  --  ( , )  --  ( , )  --  ( , )  --  ( , )
  |          |          |          |          |
(L,0)  --  ( , )  --  ( , )  --  ( , )  --  (L,L)


(L,L)-ból kiinduló minden n él node-ra, i=1..L-1 index:
    if (0,L) listája tartalmazza n node-ot L-i távolsággal, akkor n = (L-i, L)
    else n = (L, L-i)

    ekkor:

(0,0)  --  (0,1)  --  (0,2)  --  (0,3)  --  (0,L)
  |          |          |          |          |
(1,0)  --  ( , )  --  ( , )  --  ( , )  --  (1,L)
  |          |          |          |          |
(2,0)  --  ( , )  --  ( , )  --  ( , )  --  (2,L)
  |          |          |          |          |
(3,0)  --  ( , )  --  ( , )  --  ( , )  --  (3,L)
  |          |          |          |          |
(L,0)  --  (L,1)  --  (L,2)  --  (L,3)  --  (L,L)


(1,1) két szomszéddal: n1=(1,0) és n2=(0,1) = (max(n1[0], n2[0]), max(n1[1], n2[1]))

(1,2) két szomszéddal: n1=(1,1) és n2=(0,2) = (max(n1[0], n2[0]), max(n1[1], n2[1]))

(1,3) két szomszéddal: n1=(1,2) és n2=(0,3) = (max(n1[0], n2[0]), max(n1[1], n2[1]))

(2,1) két szomszéddal: n1=(2,0) és n2=(1,1) = (max(n1[0], n2[0]), max(n1[1], n2[1]))

...




(0,0)  --  (0,1)  --  (0,2)  --  (0,3)  --  (0,L)
  |          |          |          |          |
(1,0)  --  (1,1)  --  (1,2)  --  (1,3)  --  (1,L)
  |          |          |          |          |
(2,0)  --  (2,1)  --  (2,2)  --  (2,3)  --  (2,L)
  |          |          |          |          |
(3,0)  --  (3,1)  --  (3,2)  --  (3,3)  --  (3,L)
  |          |          |          |          |
(L,0)  --  (L,1)  --  (L,2)  --  (L,3)  --  (L,L)

*/

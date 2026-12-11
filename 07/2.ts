import { getArg, readLines } from "lib";
import {
  type BetweenFact,
  type BetweenMap,
  type Fact,
  type FactMap,
  type NodeId,
  type NodeMap,
  BetweenBuilder,
  FactBuilder,
  merge,
  Node,
  isBetweenFact,
  isCoordinatesFact,
  isOffsetFact,
  type OffsetFact,
  type Coordinates,
} from "./lib.07.2";

export async function solveSecond(
  lines: AsyncIterable<string> | Iterable<string>,
): Promise<string> {
  // const nodeMap: NodeMap = new Map();
  const factMap: FactMap = new Map();
  const betweenMap: BetweenMap = new Map();

  for await (const line of lines) {
    const id: NodeId = line.split(" is ")[0]!;
    // nodeMap.set(id, Node.create(line));

    if (!factMap.has(id)) {
      factMap.set(id, []);
    }
    factMap.set(id, [...factMap.get(id)!, FactBuilder.createFrom(line)]);

    if (line.includes("is between")) {
      const betweenKey = line.split(" is ")[1]!;
      if (!betweenMap.has(betweenKey)) {
        betweenMap.set(betweenKey, new Set());
      }
      betweenMap.set(betweenKey, new Set([...betweenMap.get(betweenKey)!, id]));
    }
  }

  // console.log("factMap", factMap);

  // console.log(`\n\n\nbetweenMap`, betweenMap);

  /* Deduplication */
  let toMerge: Array<Array<NodeId>> = [];

  factMap.forEach((facts) => {
    const betweenFacts = facts.filter((fact) =>
      isBetweenFact(fact),
    ) as BetweenFact[];
    const lowerBounds = new Map<NodeId, number>();
    const upperBounds = new Map<NodeId, number>();
    for (const betweenFact of betweenFacts) {
      const lowerBound = betweenFact[0]!;
      const countLower = lowerBounds.get(lowerBound)
        ? lowerBounds.get(lowerBound)! + 1
        : 1;
      lowerBounds.set(lowerBound, countLower);

      const upperBound = betweenFact[1]!;
      const countUpper = upperBounds.get(upperBound)
        ? upperBounds.get(upperBound)! + 1
        : 1;
      upperBounds.set(upperBound, countUpper);
    }

    lowerBounds.forEach((count, lowerBound) => {
      if (count > 1) {
        const relatedUpperBounds = betweenFacts
          .filter((betweenFact) => betweenFact[0] === lowerBound)
          .map((betweenFact) => betweenFact[1]!);
        toMerge.push(relatedUpperBounds);
      }
    });

    upperBounds.forEach((count, upperBound) => {
      if (count > 1) {
        const relatedLowerBounds = betweenFacts
          .filter((betweenFact) => betweenFact[1] === upperBound)
          .map((betweenFact) => betweenFact[0]!);
        toMerge.push(relatedLowerBounds);
      }
    });
  });

  for (const nodesArray of toMerge) {
    merge(nodesArray, factMap, betweenMap);
  }

  /* 
  "QTFM": [
    [ "MGT-DFJ", "JFCKT" ], [ "JFCKT", "TNH" ]
  ],
  ez azt jelenti, hogy QTFM = MGT-DFJ = JFCKT = TNH
  */
  toMerge = [];
  factMap.forEach((facts, key) => {
    const betweenFacts = facts.filter((fact) =>
      isBetweenFact(fact),
    ) as BetweenFact[];
    const lowerBounds = new Set(
      betweenFacts.map((betweenFact) => betweenFact[0]),
    );
    const upperBounds = new Set(
      betweenFacts.map((betweenFact) => betweenFact[1]),
    );
    if (lowerBounds.intersection(upperBounds).size > 0) {
      lowerBounds.intersection(upperBounds).forEach((sharedBoundary) => {
        const elementsWithSharedBoundary = betweenFacts.filter((fact) =>
          fact.includes(sharedBoundary!),
        );
        toMerge.push([
          key,
          ...Array.from(new Set(elementsWithSharedBoundary.flat(1))),
        ]);
      });
    }
  });
  // console.log('talaltunk parat: ', toMerge)
  for (const nodesArray of toMerge) {
    merge(nodesArray, factMap, betweenMap);
  }

  betweenMap.forEach((nodeIdsWithThisBetween) => {
    if (nodeIdsWithThisBetween.size > 1) {
      merge(Array.from(nodeIdsWithThisBetween), factMap, betweenMap);
    }
  });

  /* End of Deduplication */

  /* Cleaning up facts and adding inverted offset fact for X */
  factMap.forEach((facts, key) => {
    const coordinatesFact = facts.find((fact) => isCoordinatesFact(fact));
    if (coordinatesFact) {
      factMap.set(key, [coordinatesFact]);
    } else {
      const deduplicatedFactMap = new Map();
      facts.forEach((fact) => {
        deduplicatedFactMap.set(JSON.stringify(fact), fact);
      });
      factMap.set(key, [...deduplicatedFactMap.values()]);
    }

    const XsOffsetFact = facts.find(
      (fact) => isOffsetFact(fact) && fact.nodeId === "X",
    ) as OffsetFact;
    if (XsOffsetFact) {
      const invertedOffsetFact: OffsetFact = {
        nodeId: key,
        offset: {
          i: XsOffsetFact.offset.i * -1,
          j: XsOffsetFact.offset.j * -1,
        },
      };
      factMap.set("X", [invertedOffsetFact]);
    }
  });

  console.log("factMap", factMap);

  const resolvedMap: Map<NodeId, Coordinates> = new Map();
  const visited: Array<NodeId> = [];

  console.log("X solution", resolve("X"));

  function resolve(nodeId: NodeId): null | Coordinates {
    console.log(`\n\n\nresolving ${nodeId}...`);

    const resolvedResult = resolvedMap.get(nodeId);
    if (resolvedResult) {
      console.log(`it has solution so returning ${resolvedResult}...`);
      return resolvedResult;
    }

    if (visited.includes(nodeId)) {
      console.log(`we already visited this node, so we return null ? ...`);
      return null;
    }
    visited.push(nodeId);

    const resolveOptions = [];
    const currentFacts = factMap.get(nodeId)!;

    if (currentFacts) {
      console.log(`we walk its facts...`);
      const coordinateFacts = currentFacts.filter((fact) =>
        isCoordinatesFact(fact),
      );
      if (coordinateFacts.length > 0) {
        console.log(
          `\nfound coordinates, so returning with it ${JSON.stringify(coordinateFacts[0]!)}...`,
        );
        resolvedMap.set(nodeId, coordinateFacts[0]!);
        return coordinateFacts[0]!;
      }

      for (const currentFact of currentFacts) {
        if (isOffsetFact(currentFact)) {
          resolveOptions.push(() => {
            console.log(
              `\nan offset fact, with nodeId: ${currentFact.nodeId}...`,
            );
            if (visited.includes(currentFact.nodeId)) {
              console.log(`which we already touched so returning null...`);
              return null;
            }

            console.log(`so we try to resolve it...`);
            const result = resolve(currentFact.nodeId);
            if (!result) {
              console.log(`we couldn't so returning null...`);
              return null;
            }

            const endResult = {
              i: result.i + currentFact.offset.i,
              j: result.j + currentFact.offset.j,
            };
            console.log(
              `we could, so we save and return the endResult: ${JSON.stringify(endResult)}...`,
            );
            resolvedMap.set(nodeId, endResult);
            return endResult;
          });
        } else if (isBetweenFact(currentFact)) {
          resolveOptions.push(() => {
            console.log(
              `\na between fact, so we try to resolve both its boundaries: ${currentFact[0]!} and ${currentFact[1]!}...`,
            );
            const result1 = resolve(currentFact[0]!);
            const result2 = resolve(currentFact[1]!);
            if (!result1 || !result2) {
              console.log(
                `we couldn't (${!result1 && !result2 ? `both are null` : !result1 ? `result1 is null` : `result2 is null`}) so returning null...`,
              );
              return null;
            }

            const diffs = {
              i: Math.abs(result1.i - result2.i) / 2,
              j: Math.abs(result1.j - result2.j) / 2,
            };

            const endResult = {
              i: Math.min(result1.i, result2.i) + diffs.i,
              j: Math.min(result1.j, result2.j) + diffs.j,
            };
            console.log(
              `we could, so we save and return the endResult: ${JSON.stringify(endResult)}...`,
            );
            resolvedMap.set(nodeId, endResult);
            return endResult;
          });
        }
      }
    }

    console.log(
      `\n\nwe also try to iterate through other facts to find including ones...\n`,
    );

    factMap.forEach((otherNodeFacts, key) => {
      if (key === nodeId) {
        console.log(`this is the same as nodeId so skipping it...`);
        return;
      }

      for (const otherNodeFact of otherNodeFacts) {
        if (isOffsetFact(otherNodeFact) && otherNodeFact.nodeId === nodeId) {
          resolveOptions.push(() => {
            console.log(
              `we found a offset fact in ${key} that contains ${nodeId}:\n${JSON.stringify(otherNodeFact)}`,
            );

            if (visited.includes(key)) {
              console.log(`we already touched key ${key} so returning null...`);
              return null;
            }

            console.log(`so now we try to resolve its key: ${key}...`);
            const result = resolve(key);
            if (!result) {
              console.log(`we couldn't so returning null...`);
              return null;
            }

            const endResult = {
              i: result.i + otherNodeFact.offset.i * -1,
              j: result.j + otherNodeFact.offset.j * -1,
            };
            console.log(
              `we could, so we save and return the endResult: ${JSON.stringify(endResult)}...`,
            );
            resolvedMap.set(nodeId, endResult);
            return endResult;
          });
        } else if (
          isBetweenFact(otherNodeFact) &&
          otherNodeFact.includes(nodeId)
        ) {
          resolveOptions.push(() => {
            console.log(
              `we found a between fact in ${key} that contains ${nodeId}:\n${JSON.stringify(otherNodeFact)}`,
            );

            if (visited.includes(key)) {
              console.log(`we already touched key ${key} so returning null...`);
              return null;
            }

            console.log(`so now we try to resolve the key: ${key}...`);
            const resultOfKey = resolve(key);
            if (!resultOfKey) {
              console.log(`we couldn't so returning null...`);
              return null;
            }

            if (otherNodeFact[0] === nodeId) {
              if (visited.includes(otherNodeFact[1]!)) {
                console.log(
                  `we already touched the boundary ${otherNodeFact[1]} so returning null...`,
                );
                return null;
              }

              console.log(
                `and we try to resolve the resultOfOtherBoundary: ${otherNodeFact[1]!}...`,
              );
              const resultOfOtherBoundary = resolve(otherNodeFact[1]!);
              if (!resultOfOtherBoundary) {
                console.log(`we couldn't so returning null...`);
                return null;
              }

              const endResult = {
                i: resultOfKey.i - (resultOfOtherBoundary.i - resultOfKey.i),
                j: resultOfKey.j - (resultOfOtherBoundary.j - resultOfKey.j),
              };
              console.log(
                `we could, so we save and return the endResult: ${JSON.stringify(endResult)}...`,
              );
              resolvedMap.set(nodeId, endResult);
              return endResult;
            } else {
              if (visited.includes(otherNodeFact[0]!)) {
                console.log(
                  `we already touched the boundary ${otherNodeFact[0]} so returning null...`,
                );
                return null;
              }

              console.log(
                `and we try to resolve the resultOfOtherBoundary: ${otherNodeFact[0]!}...`,
              );
              const resultOfOtherBoundary = resolve(otherNodeFact[0]!);
              if (!resultOfOtherBoundary) {
                console.log(`we couldn't so returning null...`);
                return null;
              }

              const endResult = {
                i: resultOfKey.i + (resultOfKey.i - resultOfOtherBoundary.i),
                j: resultOfKey.j + (resultOfKey.j - resultOfOtherBoundary.j),
              };
              console.log(
                `we could, so we save and return the endResult: ${JSON.stringify(endResult)}...`,
              );
              resolvedMap.set(nodeId, endResult);
              return endResult;
            }
          });
        }
      }
    });

    let solution = null;
    for (const option of resolveOptions) {
      solution = option();
      if (solution) break;
    }

    return solution;
  }

  /* 
  
for each node in nodeMap
    filter facts by betweens
    count lowerbounds and upperbounds
    if any lowerbounds are > 1
        filter by them
        aggregate the related upperbounds
        merge(related upperbounds)
    if any upperbounds are > 1
        filter by them
        aggregate the related lowerbounds
        merge(related lowerbounds)


for each idSet in betweenMap
    if idSet.size > 1
        merge(idSet values)

  */

  /* const SHOVEL_ID = "SHOVEL";
  const shovel = nodeMap.get(SHOVEL_ID);
  const shovelCoordinates = shovel!.resolve(nodeMap)!; */

  // return `${xCoordinates.i},${xCoordinates.j}`;
  return `-`;
}

if (import.meta.main) {
  const currentDay = import.meta.dir.split("/").pop();
  const inputFile = getArg("input", `${currentDay}/input.txt`);
  console.log("solution:", await solveSecond(readLines(inputFile)));
}

/* 

mit tudunk?

KBH is +9,+9 from X
    tehát: X is -9,-9 from KBH

KBH is between NB and CTNSRS
    ismeretlenek: NB és CTNSRS

VMWV is between NB and CTNSRS
    tehát KBH = VMWV
    -- amikor ilyen van, át lehetne írni az összes node összes operandusában a KBH-t VMWV-re, és aztán törölni a KBH-t teljesen

innentől ezt teszem:


BVNJCT is between VMWV and B
BVNJCT is between BPRRHF and B
    tehát VMWV = BPRRHF

B is +43,+66 from DWWM

MH is between VMWV and NRPCB --mert itt átírtam a KBH-t VMWV-re...
    ismeretlenek: MH és NRPCB

MH is between NTGR and KBPP
    ismeretlenek: NTGR és KBPP

MH is between NTGR and JCSWFM
    tehát: KBPP = JCSWFM
    ismeretlenek: JCSWFM



tehát lehetne...

nodeMap
index, ahol node ID alapján be lennének téve a node-ok, mindegyikhez:
    - facts, tömb, ami tartalmazza pl.
        Offset +2,-7 from ABC   // ennel mindig fel kellene venni a masik iranyat is, tehat ha ez X alatt volt, akkor ABC ala azt a factet, hogy "Offset -2,+7 from X"
        Between ZZ and PPP
        Between VPR and EEEER

        Between VMWV and B
        Between BPRRHF and B

betweenMap
index, ahol "between [A] and [B]" kulcson van tárolva set, ami node-ok ID-jét tartalmazza, amire ez igaz, pl.
    - [ KBC, VMW ]


# Deduplikaciok

merge(nodesArray)
    newId = nodesArray.join('-')
    newNode = create(newId)
    for each node in nodesArray
        newNode.facts.append(node.facts)
    nodeMap.set(newNode)

    for each node in nodesMap
        for each fact
            if fact contains any of the nodesArray
                fact.replace(matchingNodeId, newId)

    delete each of nodesArray

    toDeleteFromBetweenMap = []
    for each entry in betweenMap
        if any of the nodesArray is in set
            delete all of them from the set
            add newId to the set
        if key contains any of the nodesArray
            toDeleteFromBetweenMap.push(key)
            newBetweenKey = key.replace(matchingNodeId, newId)
            insert newBetweenKey if not exist
            newBetweenKey array append(current array)

    delete each of toDeleteFromBetweenMap 
    

for each node in nodeMap
    filter facts by betweens
    count lowerbounds and upperbounds
    if any lowerbounds are > 1
        filter by them
        aggregate the related upperbounds
        merge(related upperbounds)
    if any upperbounds are > 1    (pl ennel: TSFHJ)
        filter by them
        aggregate the related lowerbounds
        merge(related lowerbounds)


for each idSet in betweenMap
    if idSet.size > 1
        merge(idSet values)


Ha minden igaz, ennek a végére kellene legyen egy duplikációktól mentes, lista, amiből egy gráf vagy fa felépíthető, és bejárható, mindig megjelölve a már érintetteket, hogy azok felé ne kezdjünk resolve-ba, elkerülve a végtelen ciklusokat

*/

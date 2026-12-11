export type Offset = { i: number; j: number };
export type Coordinates = { i: number; j: number };
export type NodeId = string;
export type NodeMap = Map<NodeId, Node>;
export type BetweenFact = Array<NodeId>;
export type OffsetFact = { offset: Offset; nodeId: NodeId };
export type Fact = BetweenFact | OffsetFact | Coordinates;
export type FactMap = Map<NodeId, Array<Fact>>;
export type BetweenMap = Map<string, Set<NodeId>>;
export type Operand = Node | Offset;
export const OPERATION_BETWEEN = "BETWEEN";
export const OPERATION_OFFSET_TO = "OFFSET_TO";
export type Operation = typeof OPERATION_BETWEEN | typeof OPERATION_OFFSET_TO;

export function isCoordinatesFact(fact: Fact): fact is Coordinates {
  return (fact as Coordinates).i !== undefined && (fact as Coordinates).j !== undefined;
}

export function isOffsetFact(fact: Fact): fact is OffsetFact {
  return (fact as OffsetFact).offset !== undefined;
}

export function isBetweenFact(fact: Fact): fact is BetweenFact {
  return (fact as BetweenFact).length === 2;
}

export function merge(
  nodesArray: Array<NodeId>,
  factMap: FactMap,
  betweenMap: BetweenMap,
) {
  const newId = nodesArray.join("-");

  const mergedFacts = nodesArray
  .filter((nodeId) => factMap.get(nodeId))
  .map((nodeId) => factMap.get(nodeId)!)

  const mergedFactMap = new Map()
  mergedFacts.flat(1).forEach(fact => {
    mergedFactMap.set(JSON.stringify(fact), fact)
  })

  factMap.set(newId, [])
  mergedFactMap.forEach(fact => factMap.set(newId, [...factMap.get(newId)!, fact]))

  // console.log(`for ${newId}, we merge these`, nodesArray);

  factMap.forEach((facts, nodeId) => {
    // console.log(`in factmap foreach, facts of ${nodeId}`, facts);
    factMap.set(
      nodeId,
      facts.map((fact) => {
        if (isOffsetFact(fact) && nodesArray.includes(fact.nodeId)) {
          const newFact = { ...fact, nodeId: newId };
          return newFact;
        } else if (isBetweenFact(fact)) {
          if (nodesArray.includes(fact[0]!) || nodesArray.includes(fact[1]!)) {
            return nodesArray.includes(fact[0]!)
              ? [newId, fact[1]!]
              : [fact[0]!, newId];
          }
        }
        return fact;
      }),
    );
  });

  for (const nodeId of nodesArray) {
    factMap.delete(nodeId);
  }

  const toDeleteFromBetweenMap: Array<string> = [];
  const toAddToBetweenMap: BetweenMap = new Map();
  betweenMap.forEach((nodeIdsWithThisBetween, betweenKey) => {
    // console.log(`in betweenMap foreach, nodeIds of ${betweenKey}`, nodeIdsWithThisBetween);

    let includedMergingIds = nodesArray.filter((nodeId) =>
      nodeIdsWithThisBetween.has(nodeId),
    );
    if (includedMergingIds.length > 0) {
      for (const mergingId of includedMergingIds) {
        nodeIdsWithThisBetween.delete(mergingId);
      }
      nodeIdsWithThisBetween.add(newId);
    }

    includedMergingIds = nodesArray.filter((nodeId) =>
      betweenKey.includes(nodeId),
    );
    if (includedMergingIds.length > 0) {
      for (const mergingId of includedMergingIds) {
        toDeleteFromBetweenMap.push(betweenKey);
        const newBetweenKey = betweenKey.replace(mergingId, newId);
        toAddToBetweenMap;
        if (!toAddToBetweenMap.has(newBetweenKey)) {
          toAddToBetweenMap.set(newBetweenKey, new Set());
        }
        toAddToBetweenMap.set(
          newBetweenKey,
          new Set([
            ...toAddToBetweenMap.get(newBetweenKey)!,
            ...nodeIdsWithThisBetween,
          ]),
        );
      }
    }
  });
  toAddToBetweenMap.forEach((nodeIdsWithThisBetween, newBetweenKey) => {
    betweenMap.set(newBetweenKey, nodeIdsWithThisBetween);
  });
  for (const deleteKey of toDeleteFromBetweenMap) {
    betweenMap.delete(deleteKey);
  }
}

export class FactBuilder {
  static createFrom(instruction: string): Fact {
    if (instruction.includes("is at")) {
      const [_, i, j] = instruction.match(
        new RegExp(/^[A-Z]+ is at (\d+),(\d+)$/),
      )!;
      return { i: Number(i), j: Number(j) };
    } else if (instruction.includes("is between")) {
      const [_, nodeId1, nodeId2] = instruction.match(
        new RegExp(/^[A-Z]+ is between ([A-Z]+) and ([A-Z]+)$/),
      )!;
      return [nodeId1!, nodeId2!];
    } else {
      const [_, signI, offsetI, signJ, offsetJ, nodeId] = instruction.match(
        new RegExp(/^[A-Z]+ is ([\+-])(\d+),([\+-])(\d+) from ([A-Z]+)$/),
      )!;
      return {
        offset: {
          i: Number(offsetI) * (signI === "-" ? -1 : 1),
          j: Number(offsetJ) * (signJ === "-" ? -1 : 1),
        },
        nodeId: nodeId!,
      };
    }
  }
}

export class BetweenBuilder {
  static createFrom(betweenInstruction: string): BetweenFact {
    const [_, nodeId1, nodeId2] = betweenInstruction.match(
      new RegExp(/^[A-Z]+ is between ([A-Z]+) and ([A-Z]+)$/),
    )!;
    return [nodeId1!, nodeId2!];
  }
}

export class Node {
  id: string;
  coordinates?: Coordinates;
  operand1?: Operand;
  operand2?: Operand;
  operation?: Operation;

  constructor(id: string) {
    this.id = id;
  }

  static create(instruction: string): Node {
    const node = new Node(instruction.split(" is ")[0]!);

    if (instruction.includes("is at")) {
      const [_, i, j] = instruction.match(
        new RegExp(/^[A-Z]+ is at (\d+),(\d+)$/),
      )!;
      node.coordinates = { i: Number(i), j: Number(j) };
    } else if (instruction.includes("is between")) {
      const [_, nodeId1, nodeId2] = instruction.match(
        new RegExp(/^[A-Z]+ is between ([A-Z]+) and ([A-Z]+)$/),
      )!;
      node.operand1 = new Node(nodeId1!);
      node.operand2 = new Node(nodeId2!);
      node.operation = OPERATION_BETWEEN;
    } else {
      const [_, signI, offsetI, signJ, offsetJ, nodeId] = instruction.match(
        new RegExp(/^[A-Z]+ is ([\+-])(\d+),([\+-])(\d+) from ([A-Z]+)$/),
      )!;
      node.operand1 = {
        i: Number(offsetI) * (signI === "-" ? -1 : 1),
        j: Number(offsetJ) * (signJ === "-" ? -1 : 1),
      };
      node.operand2 = new Node(nodeId!);
      node.operation = OPERATION_OFFSET_TO;
    }

    return node;
  }

  resolve(map: NodeMap): Coordinates {
    if (this.coordinates) return this.coordinates;

    if (this.operation === OPERATION_BETWEEN) {
      const op1Id = (this.operand1! as Node).id!;
      const op1 = map.get(op1Id)!;
      const op1Coordinates = op1.resolve(map);

      const op2Id = (this.operand2! as Node).id!;
      const op2 = map.get(op2Id)!;
      const op2Coordinates = op2.resolve(map);

      const diffs = {
        i: Math.abs(op1Coordinates.i - op2Coordinates.i) / 2,
        j: Math.abs(op1Coordinates.j - op2Coordinates.j) / 2,
      };

      return {
        i: Math.min(op1Coordinates.i, op2Coordinates.i) + diffs.i,
        j: Math.min(op1Coordinates.j, op2Coordinates.j) + diffs.j,
      };
    } else {
      const op2Id = (this.operand2! as Node).id!;
      const op2 = map.get(op2Id)!;
      const op2Coordinates = op2.resolve(map);

      return {
        i: op2Coordinates.i + (this.operand1! as Offset).i,
        j: op2Coordinates.j + (this.operand1! as Offset).j,
      };
    }
  }
}

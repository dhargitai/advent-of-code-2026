export type Offset = { i: number; j: number };
export type Coordinates = { i: number; j: number };
export type NodeMap = Map<string, Node>;
export type Operand = Node | Offset;
export const OPERATION_BETWEEN = "BETWEEN";
export const OPERATION_OFFSET_TO = "OFFSET_TO";
export type Operation = typeof OPERATION_BETWEEN | typeof OPERATION_OFFSET_TO;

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

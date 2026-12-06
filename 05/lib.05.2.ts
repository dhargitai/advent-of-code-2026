export abstract class Operation {
  operand1?: number;
  operand2?: number;

  abstract operateOn(current: number): number;
}

export class AddOperation extends Operation {
  constructor(operand: number) {
    super();
    this.operand1 = operand;
  }

  operateOn(current: number): number {
    if (current === 0) {
      return this.operand1!;
    } else {
      const newResult = String(current) + this.operand1;
      return newResult.length <= 4 ? Number(newResult) : current;
    }
  }
}

export class MultiplyOperation extends Operation {
  constructor(operand: number) {
    super();
    this.operand1 = operand;
  }

  operateOn(current: number): number {
    const newResult = current * this.operand1!;
    return String(newResult).length <= 4 ? newResult : current;
  }
}

export class DivisionOperation extends Operation {
  constructor(operand: number) {
    super();
    this.operand1 = operand;
  }

  operateOn(current: number): number {
    return Math.floor(current / this.operand1!);
  }
}

export class ReplaceOperation extends Operation {
  constructor(operand1: number, operand2: number) {
    super();
    this.operand1 = operand1;
    this.operand2 = operand2;
  }

  operateOn(current: number): number {
    return Number(
      String(current).replaceAll(String(this.operand1), String(this.operand2)),
    );
  }
}

export class OctOperation extends Operation {
  constructor() {
    super();
  }

  operateOn(current: number): number {
    const newResult = current.toString(8);
    return newResult.length <= 4 ? Number(newResult) : current;
  }
}

export class BackspaceOperation extends Operation {
  constructor() {
    super();
  }

  operateOn(current: number): number {
    if (String(current).length === 1) {
      return 0;
    }
    return Number(String(current).slice(0, -1));
  }
}

type NodeContent = {
  nodeValue: Operation | number;
  operationResult: number;
};

export class TreeNode {
  children: Array<TreeNode>;
  value: NodeContent;

  constructor(value: NodeContent) {
    this.value = value;
    this.children = [];
  }

  addChild(value: NodeContent) {
    this.children.push(new TreeNode(value));
    return this;
  }
}

export function breadthFirstTraverse(
  root: TreeNode,
  callback: (node: TreeNode) => any,
) {
  const result = [];
  const queue = [root];

  while (queue.length > 0) {
    const current = queue.shift();
    if (current === null) continue;

    result.push(callback(current!));

    for (const child of current!.children) {
      queue.push(child);
    }
  }

  return result;
}

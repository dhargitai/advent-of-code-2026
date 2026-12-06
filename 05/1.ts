import { getArg, readLines } from "lib";
import {
  AddOperation,
  BackspaceOperation,
  DivisionOperation,
  MultiplyOperation,
  OctOperation,
  ReplaceOperation,
  TreeNode,
} from "./lib.05.1";

export async function solveFirst(
  lines: AsyncIterable<string> | Iterable<string>,
): Promise<number> {
  const operations = [];

  for await (const line of lines) {
    const operationStrings = line.split(" ");
    for (const operationString of operationStrings) {
      if (operationString === "[oct]") {
        operations.push(new OctOperation());
      } else if (operationString === "[bksp]") {
        operations.push(new BackspaceOperation());
      } else if (operationString.includes("*")) {
        const operand = Number(
          operationString.match(new RegExp(/\[\*(\d+)\]/))![1],
        );
        operations.push(new MultiplyOperation(operand));
      } else if (operationString.includes("/")) {
        const operand = Number(
          operationString.match(new RegExp(/\[\/(\d+)\]/))![1],
        );
        operations.push(new DivisionOperation(operand));
      } else if (operationString.includes("->")) {
        const match = operationString.match(new RegExp(/\[(\d+)->(\d+)\]/));
        const operand1 = Number(match![1]);
        const operand2 = Number(match![2]);
        operations.push(new ReplaceOperation(operand1, operand2));
      } else {
        const operand = Number(
          operationString.match(new RegExp(/\[(\d+)\]/))![1],
        );
        operations.push(new AddOperation(operand));
      }
    }
  }

  const rootNode = new TreeNode({ nodeValue: 0, operationResult: 0 });

  let currentLevel = [rootNode];
  const results = new Set<number>()

  for (let depth = 0; depth < 3; depth++) {
    const nextLevel: TreeNode[] = [];

    for (const node of currentLevel) {
      for (const operation of operations) {
        const newOperationResult = operation.operateOn(node.value.operationResult)

        results.add(newOperationResult)
        node.addChild({
          nodeValue: operation,
          operationResult: newOperationResult,
        });
        nextLevel.push(node.children[node.children.length - 1]!);
      }
    }

    currentLevel = nextLevel;
  }

  const sumOfOperandResults = Array(...results).reduce((sum, current) => sum + current, 0)
  return sumOfOperandResults;
}

if (import.meta.main) {
  const currentDay = import.meta.dir.split("/").pop();
  const inputFile = getArg("input", `${currentDay}/input.txt`);
  console.log("solution:", await solveFirst(readLines(inputFile)));
}

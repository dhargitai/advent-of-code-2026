import { getArg, readLines } from "lib";
import {
  OctOperation,
  BackspaceOperation,
  MultiplyOperation,
  DivisionOperation,
  ReplaceOperation,
  AddOperation,
  TreeNode,
} from "./lib.05.2";

export async function solveSecond(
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
  const results = new Set<number>();
  let wasThereAnyNewNumber = true;
  let depth = 1;

  while (true) {
    const nextLevel: TreeNode[] = [];

    wasThereAnyNewNumber = false;
    for (const node of currentLevel) {
      for (const operation of operations) {
        const newOperationResult = operation.operateOn(
          node.value.operationResult,
        );

        if (!results.has(newOperationResult)) {
          wasThereAnyNewNumber = true;
          results.add(newOperationResult);
          node.addChild({
            nodeValue: operation,
            operationResult: newOperationResult,
          });
  
          nextLevel.push(node.children[node.children.length - 1]!);
        }

      }

    }
    if (!wasThereAnyNewNumber) {
      break;
    }

    currentLevel = nextLevel;
    depth++;
  }

  const sumOfOperandResults = Array(...results).reduce(
    (sum, current) => sum + current,
    0,
  );
  return sumOfOperandResults;
}

if (import.meta.main) {
  const currentDay = import.meta.dir.split("/").pop();
  const inputFile = getArg("input", `${currentDay}/input.txt`);
  console.log("solution:", await solveSecond(readLines(inputFile)));
}

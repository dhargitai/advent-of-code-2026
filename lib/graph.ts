interface GraphInterface<T> {
  addNode(node: T): void;
  addEdge(node1: T, node2: T): void;
  getNeighbors(node: T): Set<T>;
  hasEdge(node1: T, node2: T): boolean;
}

export class Graph<T> implements GraphInterface<T> {
  adjacencyList: Map<T, Set<T>>;

  constructor() {
    this.adjacencyList = new Map();
  }

  getNodes(): Map<T, Set<T>> {
    return this.adjacencyList;
  }

  addNode(node: T) {
    if (this.adjacencyList.has(node)) return;
    this.adjacencyList.set(node, new Set());
  }

  addEdge(node1: T, node2: T) {
    this.adjacencyList.get(node1)!.add(node2);
    this.adjacencyList.get(node2)!.add(node1);
  }

  getNeighbors(node: T) {
    return this.adjacencyList.get(node)!;
  }

  hasEdge(node1: T, node2: T) {
    return this.adjacencyList.get(node1)!.has(node2);
  }

  breadthFirstSearch(
    startingNode: T,
    level?: number,
  ): Set<{ node: T; distance: number }> {
    if (!this.adjacencyList.has(startingNode)) {
      throw new Error(
        `This given node is not part of this graph: ${startingNode}`,
      );
    }

    let currentLevel = 0;
    const visited = new Set<T>();
    const result: Set<{ node: T; distance: number }> = new Set();

    const queue: T[] = [startingNode];
    visited.add(startingNode);

    while (queue.length > 0) {
      if (level !== undefined && currentLevel > level) break;

      const currentLevelSize = queue.length;

      for (let i = 0; i < currentLevelSize; i++) {
        const current = queue.shift()!;

        result.add({ node: current, distance: currentLevel });

        for (const neighbor of this.getNeighbors(current)!) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            queue.push(neighbor);
          }
        }
      }

      currentLevel++;
    }

    return result;
  }

  breadthFirstTraverse(
    startingNode: T,
    callback: (node: T, distance: number, neighbors: Set<T>) => void,
    level?: number,
  ): void {
    if (!this.adjacencyList.has(startingNode)) {
      throw new Error(
        `This given node is not part of this graph: ${startingNode}`,
      );
    }

    let currentLevel = 0;
    const visited = new Set<T>();
    callback(startingNode, currentLevel, this.getNeighbors(startingNode));

    const queue: T[] = [startingNode];
    visited.add(startingNode);

    while (queue.length > 0) {
      if (level !== undefined && currentLevel > level) break;

      const currentLevelSize = queue.length;

      for (let i = 0; i < currentLevelSize; i++) {
        const current = queue.shift()!;

        callback(current, currentLevel, this.getNeighbors(current));

        for (const neighbor of this.getNeighbors(current)!) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            queue.push(neighbor);
          }
        }
      }

      currentLevel++;
    }
  }
}

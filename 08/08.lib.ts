export function reverse(s: string): string {
  return [...s].reverse().join("");
}

export function lengthAtStep(initialLength: number, step: number): number {
  return initialLength + ((step * (step + 1)) / 2)
}

export function stepsToExceed(initialLength: number, targetLength: number) {
  return (
    Math.floor((Math.sqrt(1 + 8 * (targetLength - initialLength)) - 1) / 2) + 1
  );
}

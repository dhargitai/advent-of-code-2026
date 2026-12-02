export function shiftEndToStart(s: string, k: number) {
  if (!s.length) return s;
  const shift = ((k % s.length) + s.length) % s.length;
  return s.slice(s.length - shift) + s.slice(0, s.length - shift);
}

export function shiftStartToEnd(s: string, k: number) {
  if (!s.length) return s;
  const shift = ((k % s.length) + s.length) % s.length;
  return s.slice(shift) + s.slice(0, shift);
}
export type Point = [x: number, y: number];
export type Triangle = [Point, Point, Point];

const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : Math.abs(a);
/** Which side of the line from a to b the point p is on. */
const side = ([ax, ay]: Point, [bx, by]: Point, [px, py]: Point) => (bx - ax) * (py - ay) - (by - ay) * (px - ax);

// Fast: never looks at the inside, only at the three corners (Pick's theorem).
export function fast([a, b, c]: Triangle) {
  const onEdge = [[a, b], [b, c], [c, a]].reduce((sum, [p, q]) => sum + gcd(q[0] - p[0], q[1] - p[1]), 0);
  return (Math.abs(side(a, b, c)) - onEdge + 2) / 2;
}

// Fast, with a mistake: it forgets that an edge can pass through grid points.
export function fastWithBug([a, b, c]: Triangle) {
  return Math.floor((Math.abs(side(a, b, c)) - 3 + 2) / 2);
}

// Brute force: goes to every grid point and looks.
export function pointsInside([a, b, c]: Triangle) {
  const xs = [a[0], b[0], c[0]], ys = [a[1], b[1], c[1]], found: Point[] = [];
  for (let y = Math.min(...ys); y <= Math.max(...ys); y++) for (let x = Math.min(...xs); x <= Math.max(...xs); x++) {
    const sides = [side(a, b, [x, y]), side(b, c, [x, y]), side(c, a, [x, y])];
    if (sides.every(s => s > 0) || sides.every(s => s < 0)) found.push([x, y]);
  }
  return found;
}

import { useMemo } from 'react';
import { ColorId, COLOR_HEX, ShapeId } from '../domain/combination';

export const INK = '#151515';

interface ShapeGraphicProps {
  shape: ShapeId;
  fill?: string;
  strokeWidth?: number;
}

const SIZE = 110;
const HALF = SIZE / 2;
// equilateral triangle with the same height as the other shapes
const TRIANGLE_HALF_WIDTH = SIZE / Math.sqrt(3);

/**
 * Shape whose bounding box is centered on (0,0); all shapes share the same height,
 * so their top and bottom edges line up in a row.
 */
export function ShapeGraphic({ shape, fill = 'none', strokeWidth = 4 }: ShapeGraphicProps) {
  const common = { fill, stroke: INK, strokeWidth, strokeLinejoin: 'round' as const };
  switch (shape) {
    case 'circle':
      return <circle r={HALF} {...common} />;
    case 'square':
      return <rect x={-HALF} y={-HALF} width={SIZE} height={SIZE} {...common} />;
    case 'triangle':
      return <polygon points={`0,${-HALF} ${TRIANGLE_HALF_WIDTH},${HALF} ${-TRIANGLE_HALF_WIDTH},${HALF}`} {...common} />;
  }
}

function random(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

type Point = [number, number];

function smoothClosedPath(points: Point[]): string {
  const n = points.length;
  const at = (i: number) => points[(i + n) % n];
  const f = (v: number) => v.toFixed(1);
  let d = `M${f(points[0][0])},${f(points[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1: Point = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Point = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return `${d}Z`;
}

function createSplash(seed: number) {
  const rnd = random(seed);
  const count = 9 + Math.floor(rnd() * 8);
  const wobble = 0.3 + rnd() * 0.4;
  const rotation = rnd() * Math.PI * 2;
  const body: Point[] = Array.from({ length: count }, (_, i) => {
    const angle = rotation + (i / count) * Math.PI * 2;
    const radius = 52 * (1 - wobble / 2 + rnd() * wobble);
    return [Math.cos(angle) * radius, Math.sin(angle) * radius];
  });
  const drops = Array.from({ length: 2 + Math.floor(rnd() * 6) }, () => {
    const angle = rnd() * Math.PI * 2;
    const distance = 64 + rnd() * 20;
    return { cx: Math.cos(angle) * distance, cy: Math.sin(angle) * distance, r: 2.5 + rnd() * 6 };
  });
  return { path: smoothClosedPath(body), drops };
}

/** A new random seed for a splash shape. */
export function randomSplashSeed(): number {
  return 1 + Math.floor(Math.random() * 2147483645);
}

/** Paint splash centered on (0,0); the same seed always gives the same shape. */
export function SplashGraphic({ color, seed }: { color: ColorId; seed: number }) {
  const { path, drops } = useMemo(() => createSplash(seed), [seed]);
  return (
    <g fill={COLOR_HEX[color]}>
      <path d={path} />
      {drops.map((drop, i) => <circle key={i} {...drop} />)}
    </g>
  );
}

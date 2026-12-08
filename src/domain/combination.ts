export type ShapeId = 'circle' | 'triangle' | 'square';
export type ColorId = 'red' | 'blue' | 'yellow';
export type Combination = Record<ShapeId, ColorId>;
export type Assignment = Partial<Combination>;

export const SHAPES: ShapeId[] = ['circle', 'triangle', 'square'];
export const COLORS: ColorId[] = ['red', 'blue', 'yellow'];

export const COLOR_HEX: Record<ColorId, string> = {
  red: '#d72a1f',
  blue: '#1f4e9c',
  yellow: '#f2c12e',
};

export function isComplete(assignment: Assignment): assignment is Combination {
  return SHAPES.every((shape) => assignment[shape] !== undefined);
}

export function usedColors(assignment: Assignment): ColorId[] {
  return SHAPES.map((shape) => assignment[shape]).filter((c): c is ColorId => c !== undefined);
}

export function assign(assignment: Assignment, shape: ShapeId, color: ColorId): Assignment {
  if (assignment[shape] || usedColors(assignment).includes(color)) return assignment;
  return { ...assignment, [shape]: color };
}

export function unassign(assignment: Assignment, shape: ShapeId): Assignment {
  const next = { ...assignment };
  delete next[shape];
  return next;
}

export function toKey(combination: Combination): string {
  return SHAPES.map((shape) => `${shape}=${combination[shape]}`).join(',');
}

export function fromKey(key: string | null | undefined): Combination | null {
  if (!key) return null;
  const result: Assignment = {};
  for (const part of key.split(',')) {
    const [shape, color] = part.split('=') as [ShapeId, ColorId];
    if (!SHAPES.includes(shape) || !COLORS.includes(color)) return null;
    result[shape] = color;
  }
  if (!isComplete(result) || new Set(usedColors(result)).size !== COLORS.length) return null;
  return result;
}

export function sameCombination(a: Combination | null, b: Combination | null): boolean {
  return !!a && !!b && toKey(a) === toKey(b);
}

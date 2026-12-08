import { PointerEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  assign, Assignment, ColorId, COLOR_HEX, COLORS, Combination, isComplete, ShapeId, SHAPES, unassign, usedColors,
} from '../domain/combination';
import { randomSplashSeed, ShapeGraphic, SplashGraphic } from './graphics';

type Item = { kind: 'shape'; id: ShapeId } | { kind: 'color'; id: ColorId };
type Point = { x: number; y: number };

interface Drag {
  item: Item;
  pointerId: number;
  start: Point;
  offset: Point;
  pos: Point;
  moved: boolean;
}

const WIDTH = 600;
const HEIGHT = 760;
const COLUMNS = [110, 300, 490];
const ROW = { shapes: 110, middle: 380, colors: 650 };
const SNAP_DISTANCE = 95;
const CLICK_TOLERANCE = 6;
const COMPLETE_DELAY = 1100;

const sameItem = (a: Item | null, b: Item | null) => !!a && !!b && a.kind === b.kind && a.id === b.id;
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

interface Props {
  onComplete: (combination: Combination) => void;
}

export function Composer({ onComplete }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  // colors are shuffled so their position does not bias the choice
  const [colorOrder] = useState(() => shuffle(COLORS));
  // every visit gets differently shaped splashes
  const [splashSeeds] = useState(() => Object.fromEntries(COLORS.map((c) => [c, randomSplashSeed()])) as Record<ColorId, number>);
  const [assignment, setAssignment] = useState<Assignment>({});
  const [drag, setDrag] = useState<Drag | null>(null);
  const [selected, setSelected] = useState<Item | null>(null);

  const used = usedColors(assignment);
  const shapeOf = (color: ColorId) => SHAPES.find((shape) => assignment[shape] === color);
  const complete = isComplete(assignment);

  useEffect(() => {
    if (!isComplete(assignment)) return;
    const timeout = setTimeout(() => onComplete(assignment), COMPLETE_DELAY);
    return () => clearTimeout(timeout);
  }, [assignment, onComplete]);

  const home = (item: Item): Point => {
    if (item.kind === 'shape') {
      const x = COLUMNS[SHAPES.indexOf(item.id)];
      return { x, y: assignment[item.id] ? ROW.middle : ROW.shapes };
    }
    const shape = shapeOf(item.id);
    return shape
      ? { x: COLUMNS[SHAPES.indexOf(shape)], y: ROW.middle }
      : { x: COLUMNS[colorOrder.indexOf(item.id)], y: ROW.colors };
  };

  const isFree = (item: Item) => (item.kind === 'shape' ? !assignment[item.id] : !used.includes(item.id));

  const candidates = (item: Item): Item[] =>
    item.kind === 'shape'
      ? COLORS.filter((id) => !used.includes(id)).map((id) => ({ kind: 'color' as const, id }))
      : SHAPES.filter((id) => !assignment[id]).map((id) => ({ kind: 'shape' as const, id }));

  const target = useMemo(() => {
    if (!drag?.moved) return null;
    let best: { item: Item; d: number } | null = null;
    for (const candidate of candidates(drag.item)) {
      const d = distance(drag.pos, home(candidate));
      if (d < SNAP_DISTANCE && (!best || d < best.d)) best = { item: candidate, d };
    }
    return best?.item ?? null;
  }, [drag, assignment]); // eslint-disable-line react-hooks/exhaustive-deps

  const combine = (a: Item, b: Item) => {
    const shape = (a.kind === 'shape' ? a : b).id as ShapeId;
    const color = (a.kind === 'color' ? a : b).id as ColorId;
    setAssignment((current) => assign(current, shape, color));
    setSelected(null);
  };

  const toSvgPoint = (e: PointerEvent): Point => {
    const svg = svgRef.current;
    const matrix = svg?.getScreenCTM();
    if (!svg || !matrix) return { x: 0, y: 0 };
    const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
    return { x: point.x, y: point.y };
  };

  const onPointerDown = (item: Item) => (e: PointerEvent) => {
    if (complete || drag) return;
    e.preventDefault();
    svgRef.current?.setPointerCapture(e.pointerId);
    const pointer = toSvgPoint(e);
    const origin = home(item);
    setDrag({
      item,
      pointerId: e.pointerId,
      start: pointer,
      offset: { x: pointer.x - origin.x, y: pointer.y - origin.y },
      pos: origin,
      moved: false,
    });
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const pointer = toSvgPoint(e);
    const moved = drag.moved || distance(pointer, drag.start) > CLICK_TOLERANCE;
    if (!moved || !isFree(drag.item)) return;
    setDrag({ ...drag, moved, pos: { x: pointer.x - drag.offset.x, y: pointer.y - drag.offset.y } });
  };

  const onPointerUp = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const { item, moved } = drag;
    setDrag(null);
    if (moved) {
      if (target) combine(item, target);
      return;
    }
    // click / tap: undo a combination, or select two items one after the other
    if (item.kind === 'shape' && assignment[item.id]) {
      setAssignment((current) => unassign(current, item.id));
    } else if (selected && selected.kind !== item.kind) {
      combine(selected, item);
    } else {
      setSelected(sameItem(selected, item) ? null : item);
    }
  };

  const transformFor = (item: Item) => {
    const p = sameItem(drag?.item ?? null, item) && drag?.moved ? drag.pos : home(item);
    return `translate(${p.x}px, ${p.y}px)`;
  };

  const previewColor = (shape: ShapeId): ColorId | undefined => {
    if (!drag || !target) return undefined;
    if (drag.item.kind === 'color' && sameItem(target, { kind: 'shape', id: shape })) return drag.item.id;
    if (drag.item.kind === 'shape' && drag.item.id === shape && target.kind === 'color') return target.id;
    return undefined;
  };

  const itemClass = (item: Item) => [
    'item',
    sameItem(drag?.item ?? null, item) && drag?.moved ? 'dragging' : '',
    sameItem(selected, item) ? 'selected' : '',
    sameItem(target, item) ? 'target' : '',
    complete ? '' : 'interactive',
  ].join(' ');

  const items: Item[] = [
    ...colorOrder.map((id) => ({ kind: 'color' as const, id })),
    ...SHAPES.map((id) => ({ kind: 'shape' as const, id })),
  ];
  // the dragged item is painted last so it stays on top
  const ordered = drag ? [...items.filter((i) => !sameItem(i, drag.item)), drag.item] : items;

  return (
    <svg
      ref={svgRef}
      className={`composer ${complete ? 'complete' : ''}`}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => setDrag(null)}
      role="application"
      aria-label="Drag each color onto a shape"
    >
      <line className="divider" x1={40} x2={WIDTH - 40} y1={ROW.middle - 115} y2={ROW.middle - 115} />
      <line className="divider" x1={40} x2={WIDTH - 40} y1={ROW.middle + 115} y2={ROW.middle + 115} />
      {COLUMNS.map((x, i) => (
        <circle key={i} className="slot" cx={x} cy={ROW.middle} r={4} />
      ))}
      {ordered.map((item) => {
        if (item.kind === 'color') {
          const consumed = used.includes(item.id);
          return (
            <g
              key={`color-${item.id}`}
              className={`${itemClass(item)} splash ${consumed ? 'consumed' : ''}`}
              style={{ transform: transformFor(item) }}
              onPointerDown={consumed ? undefined : onPointerDown(item)}
            >
              <circle className="hit" r={70} />
              <circle className="ring" r={82} />
              <g className="splash-body">
                <SplashGraphic color={item.id} seed={splashSeeds[item.id]} />
              </g>
            </g>
          );
        }
        const color = assignment[item.id] ?? previewColor(item.id);
        return (
          <g
            key={`shape-${item.id}`}
            className={`${itemClass(item)} shape ${assignment[item.id] ? 'colored' : ''}`}
            style={{ transform: transformFor(item) }}
            onPointerDown={onPointerDown(item)}
          >
            <circle className="hit" r={70} />
            <circle className="ring" r={82} />
            <g className="shape-body">
              <ShapeGraphic shape={item.id} fill={color ? COLOR_HEX[color] : '#fffdf7'} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

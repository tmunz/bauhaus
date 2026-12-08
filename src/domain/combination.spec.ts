import { assign, fromKey, isComplete, toKey, unassign } from './combination';

describe('combination', () => {
  it('assigns each color only once and each shape only once', () => {
    let a = assign({}, 'circle', 'blue');
    expect(assign(a, 'square', 'blue')).toBe(a);
    expect(assign(a, 'circle', 'red')).toBe(a);
    a = assign(a, 'triangle', 'yellow');
    expect(isComplete(a)).toBe(false);
    a = assign(a, 'square', 'red');
    expect(isComplete(a)).toBe(true);
    expect(unassign(a, 'circle')).toEqual({ triangle: 'yellow', square: 'red' });
  });

  it('round-trips keys and rejects invalid ones', () => {
    const c = { circle: 'blue', triangle: 'yellow', square: 'red' } as const;
    expect(toKey(c)).toBe('circle=blue,triangle=yellow,square=red');
    expect(fromKey(toKey(c))).toEqual(c);
    expect(fromKey('circle=blue,triangle=blue,square=red')).toBeNull();
    expect(fromKey('circle=green,triangle=yellow,square=red')).toBeNull();
    expect(fromKey('')).toBeNull();
  });
});

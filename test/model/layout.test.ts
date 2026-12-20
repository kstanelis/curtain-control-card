import { describe, expect, it } from 'vitest';
import { computeLayout } from '../../src/model/layout';

describe('computeLayout', () => {
  it('4 pill curtains in a Masonry column: one compact row, buttons stacked', () => {
    const l = computeLayout(4, 440, 360, 'pill');
    expect(l.rows).toBe(1);
    expect(l.perRow).toBe(4);
    expect(l.colW).toBeCloseTo(96);
    expect(l.rowH).toBeCloseTo(328);
    expect(l.compact).toBe(true);
    expect(l.buttons).toBe('stacked');
    expect(l.sizes).toEqual({ name: 13, pct: 20, btn: 40, header: 44, chip: 14 });
  });

  it('8 fabric curtains in a Masonry column wrap to 2 rows of 4', () => {
    const l = computeLayout(8, 440, 704, 'fabric');
    expect(l.rows).toBe(2);
    expect(l.perRow).toBe(4);
    expect(l.colW).toBeCloseTo(96);
    expect(l.rowH).toBeCloseTo(330);
    expect(l.buttons).toBe('stacked');
    expect(l.sizes.header).toBe(22);
  });

  it('forces a button row when the row is too short to stack', () => {
    const l = computeLayout(8, 440, 360, 'pill');
    expect(l.rows).toBe(2);
    expect(l.rowH).toBeCloseTo(158);
    expect(l.buttons).toBe('row');
  });

  it('wide pill columns use normal sizes and a button row', () => {
    const l = computeLayout(4, 1376, 360, 'pill');
    expect(l.colW).toBeCloseTo(330);
    expect(l.compact).toBe(false);
    expect(l.buttons).toBe('row');
    expect(l.sizes).toEqual({ name: 16, pct: 28, btn: 48, header: 36, chip: 20 });
  });

  it('wide fabric columns put buttons at the side', () => {
    expect(computeLayout(4, 1376, 360, 'fabric').buttons).toBe('side');
  });

  it('wraps an odd count into rows of ceil(n/2)', () => {
    const l = computeLayout(5, 300, 360, 'pill');
    expect(l.rows).toBe(2);
    expect(l.perRow).toBe(3);
    expect(l.colW).toBeCloseTo(84);
  });

  it('never wraps a single curtain', () => {
    const l = computeLayout(1, 50, 360, 'pill');
    expect(l.rows).toBe(1);
    expect(l.perRow).toBe(1);
  });

  describe('unavailable label', () => {
    it('runs vertically in a tall track', () => {
      expect(computeLayout(4, 440, 360, 'pill').unavailableLabel).toBe('vertical');
      expect(computeLayout(4, 1376, 360, 'fabric').unavailableLabel).toBe('vertical');
    });

    it('turns horizontal in a short track of two wrapped rows with a button row', () => {
      // rowH 158 - header 44 - gaps 16 - buttons 40 = 58 px of track, in a 96 px column
      expect(computeLayout(8, 440, 360, 'pill').unavailableLabel).toBe('horizontal');
    });

    it('turns horizontal in a short track beside side buttons', () => {
      // rowH 88 - header 22 - gaps 16 = 50 px of track, in a 330 px column
      expect(computeLayout(4, 1376, 120, 'fabric').unavailableLabel).toBe('horizontal');
    });

    it('stays vertical when the column is narrower than the short track', () => {
      // rowH 178 - 44 - 16 - 40 = 78 px of track, in a 61 px column
      expect(computeLayout(8, 300, 400, 'pill').unavailableLabel).toBe('vertical');
    });

    it('stays vertical before the card is measured', () => {
      expect(computeLayout(4, 0, 0, 'pill').unavailableLabel).toBe('vertical');
    });
  });

  it.each([
    [4, 0, 0, 'pill'],
    [8, 0, 360, 'fabric'],
  ] as const)('stays finite and non-negative at %i x %i x %i', (n, w, h, style) => {
    const l = computeLayout(n, w, h, style);
    for (const v of [l.colW, l.rowH, l.perRow, ...Object.values(l.sizes)]) {
      expect(Number.isFinite(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(0);
    }
  });
});

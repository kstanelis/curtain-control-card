import { describe, expect, it } from 'vitest';
import { isMoving, makeCurtain } from '../../src/model/curtain';

const base = {
  key: '0:cover.a',
  entityId: 'cover.a',
  name: 'A',
  state: 'open',
  position: 65,
  stateLabel: 'Open',
  inverted: false,
  features: { open: true, stop: true, close: true, setPosition: true },
};

describe('makeCurtain', () => {
  it('keeps known states and a valid position', () => {
    const c = makeCurtain(base);
    expect(c.state).toBe('open');
    expect(c.position).toBe(65);
  });

  it.each(['open', 'closed', 'opening', 'closing'])('accepts state %s', (state) => {
    expect(makeCurtain({ ...base, state }).state).toBe(state);
  });

  it.each(['unavailable', 'unknown', '', 'stopped'])('maps state %j to unavailable', (state) => {
    expect(makeCurtain({ ...base, state }).state).toBe('unavailable');
  });

  it('clamps and rounds the position, null for junk', () => {
    expect(makeCurtain({ ...base, position: '42.6' }).position).toBe(43);
    expect(makeCurtain({ ...base, position: 140 }).position).toBe(100);
    expect(makeCurtain({ ...base, position: undefined }).position).toBeNull();
    expect(makeCurtain({ ...base, position: 'abc' }).position).toBeNull();
  });

  describe('inverted', () => {
    const inv = { ...base, inverted: true };

    it.each([
      ['open', 'closed'],
      ['closed', 'open'],
      ['opening', 'closing'],
      ['closing', 'opening'],
      ['unknown', 'unavailable'],
    ])('state %s reads as %s', (state, shown) => {
      expect(makeCurtain({ ...inv, state }).state).toBe(shown);
    });

    it('mirrors the position; no position stays null', () => {
      expect(makeCurtain({ ...inv, position: 65 }).position).toBe(35);
      expect(makeCurtain({ ...inv, position: 0 }).position).toBe(100);
      expect(makeCurtain({ ...inv, position: 140 }).position).toBe(0);
      expect(makeCurtain({ ...inv, position: undefined }).position).toBeNull();
    });

    it('swaps the open and close features', () => {
      const features = { open: true, stop: false, close: false, setPosition: true };
      expect(makeCurtain({ ...inv, features }).features).toEqual({
        open: false,
        stop: false,
        close: true,
        setPosition: true,
      });
    });
  });

  it('is frozen', () => {
    const c = makeCurtain(base);
    expect(Object.isFrozen(c)).toBe(true);
    expect(Object.isFrozen(c.features)).toBe(true);
  });
});

describe('isMoving', () => {
  it('is true only while opening or closing', () => {
    expect(['opening', 'closing', 'open', 'closed', 'unavailable'].map(isMoving)).toEqual([
      true,
      true,
      false,
      false,
      false,
    ]);
  });
});

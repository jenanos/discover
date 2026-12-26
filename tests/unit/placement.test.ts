import { describe, expect, it } from 'vitest';
import { nudgeAt, sideAt } from '../../src/core/placement.ts';

it('bytter side annenhver gang', () => {
  expect([0, 1, 2, 3].map(sideAt)).toEqual(['left', 'right', 'left', 'right']);
});

describe.each([['720p', 16], ['1080p', 24], ['4K', 48]] as const)('forskyvningen i %s', (_name, rem) => {
  const path = Array.from({ length: 4000 }, (_, i) => nudgeAt(i, rem));
  it('starter i midten og går høyst en halv rem ut', () => {
    expect(path[0]).toEqual({ x: 0, y: 0 });
    for (const axis of ['x', 'y'] as const) {
      expect(Math.max(...path.map((p) => Math.abs(p[axis])))).toBeLessThanOrEqual(rem / 2);
      expect(Math.min(...path.map((p) => p[axis]))).toBe(-Math.max(...path.map((p) => p[axis])));
    }
  });
  it('flytter aldri mer enn én piksel om gangen', () => {
    path.slice(1).forEach((p, i) => {
      expect(Math.abs(p.x - path[i]!.x)).toBe(1);
      expect(Math.abs(p.y - path[i]!.y)).toBe(1);
    });
  });
  it('sprer seg over en flate og ikke bare en strek', () => {
    expect(new Set(path.map((p) => `${p.x},${p.y}`)).size).toBeGreaterThan(rem * 4);
  });
});

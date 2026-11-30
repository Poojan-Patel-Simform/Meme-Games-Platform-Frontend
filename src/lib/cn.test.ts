import { describe, expect, it } from 'vitest';
import { cn } from './cn';

describe('cn', () => {
  it('merges class names and lets the last Tailwind class win', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4');
  });

  it('skips falsy values', () => {
    expect(cn('a', false && 'b', undefined, 'c')).toBe('a c');
  });
});

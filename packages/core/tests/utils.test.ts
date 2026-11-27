import { describe, it, expect } from 'bun:test';
import { generateId } from '../src/utils.ts';

describe('generateId', () => {
  it('should return a string of length 9', () => {
    const id = generateId();
    expect(typeof id).toBe('string');
    expect(id.length).toBe(9);
  });

  it('should return a different value each time', () => {
    const id1 = generateId();
    const id2 = generateId();
    expect(id1).not.toBe(id2);
  });
});

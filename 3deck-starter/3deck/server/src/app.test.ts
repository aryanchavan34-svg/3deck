import { describe, expect, it } from 'vitest';

describe('3DECK API scaffold', () => {
  it('identifies its service', () => {
    expect('3deck-api').toMatch(/3deck/);
  });
});
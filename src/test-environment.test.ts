import { describe, expect, test } from 'vite-plus/test';

// vite.config.ts runs every `.test.ts` file in the node project.
describe('a .test.ts file', () => {
  test('runs in Node, with no DOM', () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');
    expect(expect.getState().environment).toBe('node');
  });
});

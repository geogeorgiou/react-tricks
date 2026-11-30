import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vite-plus/test';

// vite.config.ts runs every `.test.tsx` file in the jsdom project.
describe('a .test.tsx file', () => {
  test('runs in jsdom and can render a component', () => {
    expect(expect.getState().environment).toBe('jsdom');
    render(<p>rendered</p>);
    expect(screen.getByText('rendered').tagName).toBe('P');
  });
});

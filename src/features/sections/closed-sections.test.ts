// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vite-plus/test';

import {
  CLOSED_SECTIONS_KEY,
  readClosedSections,
  useClosedSections,
} from './closed-sections';

describe('readClosedSections', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('starts with every Section open', () => {
    expect(readClosedSections()).toEqual([]);
  });

  test('reads the stored Section titles', () => {
    localStorage.setItem(CLOSED_SECTIONS_KEY, '["Effects","Memoization"]');
    expect(readClosedSections()).toEqual(['Effects', 'Memoization']);
  });

  test('drops titles that are not Sections any more', () => {
    localStorage.setItem(CLOSED_SECTIONS_KEY, '["Effects","Old",3]');
    expect(readClosedSections()).toEqual(['Effects']);
  });

  test('ignores a value that is not a list', () => {
    localStorage.setItem(CLOSED_SECTIONS_KEY, '{nope');
    expect(readClosedSections()).toEqual([]);
    localStorage.setItem(CLOSED_SECTIONS_KEY, '"Effects"');
    expect(readClosedSections()).toEqual([]);
  });
});

describe('the stored key', () => {
  // Learners' closed Sections are already stored under this key.
  test('reads Sections closed before a release', async () => {
    localStorage.setItem('sidebar_closed_sections', '["Effects"]');
    // A fresh copy of the module, so the key is read as it loads.
    vi.resetModules();
    const fresh = await import('./closed-sections');
    expect(fresh.readClosedSections()).toEqual(['Effects']);
  });
});

describe('useClosedSections', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('keeps working once no Lesson is active', () => {
    const { result, rerender } = renderHook(
      (lesson: Parameters<typeof useClosedSections>[0]) =>
        useClosedSections(lesson),
      { initialProps: { id: 'some-lesson', section: 'Effects' } },
    );
    act(() => result.current.setSectionOpen('Memoization', false));
    rerender(undefined);
    expect(result.current.isOpen('Memoization')).toBe(false);
    expect(result.current.isOpen('Effects')).toBe(true);
  });

  test('opens the Section of the active Lesson', () => {
    localStorage.setItem(CLOSED_SECTIONS_KEY, '["Effects","Memoization"]');
    const { result } = renderHook(() =>
      useClosedSections({ id: 'some-lesson', section: 'Effects' }),
    );
    expect(result.current.isOpen('Effects')).toBe(true);
    expect(result.current.isOpen('Memoization')).toBe(false);
  });

  test('remembers a Section the learner closes', () => {
    const { result } = renderHook(() => useClosedSections(undefined));
    act(() => result.current.setSectionOpen('Effects', false));
    expect(result.current.isOpen('Effects')).toBe(false);
    expect(readClosedSections()).toEqual(['Effects']);
  });
});

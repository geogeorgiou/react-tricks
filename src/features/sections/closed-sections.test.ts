// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'vite-plus/test';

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
  test('reads Sections closed before a release', () => {
    localStorage.setItem('sidebar_closed_sections', '["Effects"]');
    expect(readClosedSections()).toEqual(['Effects']);
  });
});

describe('useClosedSections', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('works with no active Lesson', () => {
    localStorage.setItem(CLOSED_SECTIONS_KEY, '["Effects"]');
    const { result } = renderHook(() => useClosedSections(undefined));
    expect(result.current.isOpen('Effects')).toBe(false);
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

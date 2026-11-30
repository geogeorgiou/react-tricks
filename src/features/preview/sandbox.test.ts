// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';

import {
  beginSession,
  clearEntries,
  formatArg,
  formatMessage,
  getEntries,
  installSandbox,
  retainSession,
  subscribe,
} from './sandbox';

// The sandbox wraps whatever console it finds at install time; a silent spy
// stands in for the real `console.debug` so forwarding can be observed.
const realDebug = vi.spyOn(console, 'debug').mockImplementation(() => {});
installSandbox();

const messages = (read = getEntries) => read().map((e) => e.message);
const flushMicrotasks = () => new Promise<void>((r) => queueMicrotask(r));
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe('preview sandbox', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  // Runs first: the sandbox's state is module-wide.
  test('records nothing before a session begins', () => {
    expect(getEntries()).toEqual([]);
    console.debug('too early');
    expect(getEntries()).toEqual([]);
  });

  test('records console output only while a session is retained', async () => {
    vi.useFakeTimers();
    beginSession();
    const release = retainSession();

    console.log('inside', 1);
    expect(messages()).toEqual(['inside 1']);

    release();
    await vi.runAllTimersAsync();
    console.log('outside');
    expect(messages()).toEqual(['inside 1']);
  });

  test('a StrictMode-style release + retain keeps the session alive', async () => {
    vi.useFakeTimers();
    beginSession();
    const release = retainSession();
    release();
    const releaseAgain = retainSession();
    await vi.runAllTimersAsync();

    console.warn('still recording');
    expect(getEntries().at(-1)).toMatchObject({
      level: 'warn',
      message: 'still recording',
    });
    releaseAgain();
    await vi.runAllTimersAsync();
  });

  test('still forwards every call to the real console', () => {
    realDebug.mockClear();
    console.debug('forwarded', 2);
    expect(realDebug).toHaveBeenCalledExactlyOnceWith('forwarded', 2);
  });

  test('installing twice records each call once', () => {
    installSandbox();
    beginSession();
    console.debug('once');
    expect(messages()).toEqual(['once']);
  });

  test('gives each entry a new, increasing id', () => {
    beginSession();
    console.debug('first');
    console.debug('second');
    const [first, second] = getEntries();
    expect(second.id).toBeGreaterThan(first.id);
  });

  test('keeps only the latest 300 entries', () => {
    beginSession();
    for (let i = 1; i <= 301; i++) console.debug(String(i));
    expect(messages()).toHaveLength(300);
    expect(messages()[0]).toBe('2');
    expect(messages().at(-1)).toBe('301');
  });

  test('clearEntries empties the console', () => {
    beginSession();
    console.debug('gone');
    clearEntries();
    expect(getEntries()).toEqual([]);
  });

  test('notifies subscribers once per batch of output, until they unsubscribe', async () => {
    beginSession();
    await flushMicrotasks();
    const listener = vi.fn();
    const unsubscribe = subscribe(listener);

    console.debug('a');
    console.debug('b');
    expect(listener).not.toHaveBeenCalled();
    await flushMicrotasks();
    expect(listener).toHaveBeenCalledTimes(1);

    console.debug('c');
    await flushMicrotasks();
    expect(listener).toHaveBeenCalledTimes(2);

    clearEntries();
    await flushMicrotasks();
    expect(listener).toHaveBeenCalledTimes(3);

    beginSession();
    await flushMicrotasks();
    expect(listener).toHaveBeenCalledTimes(4);

    unsubscribe();
    console.debug('d');
    await flushMicrotasks();
    expect(listener).toHaveBeenCalledTimes(4);
  });

  // Real timers: fake timers would replace the patched setInterval.
  test('clears intervals left running when the session ends', async () => {
    const tick = vi.fn();
    beginSession();
    const release = retainSession();
    setInterval(tick, 10);

    await wait(35);
    const callsWhileRunning = tick.mock.calls.length;
    expect(callsWhileRunning).toBeGreaterThan(0);

    release();
    await wait(5);
    const callsAtRelease = tick.mock.calls.length;
    await wait(40);
    expect(tick.mock.calls.length).toBe(callsAtRelease);
  });

  test('a new session clears the intervals the last one left running', async () => {
    const tick = vi.fn();
    beginSession();
    const release = retainSession();
    setInterval(tick, 10);
    await wait(25);

    beginSession();
    const callsAtNewSession = tick.mock.calls.length;
    await wait(40);
    expect(tick.mock.calls.length).toBe(callsAtNewSession);
    release();
    await wait(5);
  });

  test('formats printf-style messages like the browser console', () => {
    expect(formatMessage(['%s has %d items', 'cart', 3])).toBe(
      'cart has 3 items',
    );
    expect(formatMessage(['%cstyled', 'color: red'])).toBe('styled');
    expect(formatMessage([{ a: 1 }])).toBe('{\n  "a": 1\n}');
    expect(formatMessage([1, 'apple'])).toBe('1 apple');
    expect(formatMessage(['100%% done'])).toBe('100% done');
    expect(formatMessage(['%s and %s', 'a'])).toBe('a and %s');
    expect(formatMessage(['%s!', 'a', 'b'])).toBe('a! b');
  });
});

describe('a freshly loaded sandbox', () => {
  // A fresh copy of the module, so its starting state is read as it loads.
  // It patches the console and timers again, so they are put back after.
  test('starts empty, not recording and not installed', async () => {
    const levels = ['log', 'info', 'warn', 'error', 'debug'] as const;
    const savedConsole = levels.map((level) => console[level]);
    const savedTimers = {
      setInterval: window.setInterval,
      clearInterval: window.clearInterval,
    };
    vi.resetModules();
    const fresh = await import('./sandbox');
    try {
      expect(fresh.getEntries()).toEqual([]);

      const listener = vi.fn();
      fresh.subscribe(listener);
      fresh.installSandbox();
      fresh.installSandbox();
      console.debug('too early');
      expect(fresh.getEntries()).toEqual([]);

      fresh.beginSession();
      console.debug('once');
      expect(messages(fresh.getEntries)).toEqual(['once']);
      await flushMicrotasks();
      expect(listener).toHaveBeenCalled();
    } finally {
      levels.forEach((level, i) => (console[level] = savedConsole[i]));
      Object.assign(window, savedTimers);
    }
  });
});

describe('formatArg', () => {
  test('names the function, or calls it anonymous', () => {
    function named() {}
    expect(formatArg(named)).toBe('ƒ named()');
    expect(
      formatArg(Object.defineProperty(() => {}, 'name', { value: '' })),
    ).toBe('ƒ anonymous()');
  });

  test('shows an Error as its name and message', () => {
    expect(formatArg(new TypeError('bad input'))).toBe('TypeError: bad input');
  });

  test('shows values that are not objects as the console would', () => {
    expect(formatArg(undefined)).toBe('undefined');
    expect(formatArg(null)).toBe('null');
    expect(formatArg(3)).toBe('3');
  });

  test('falls back to the object tag for a circular structure', () => {
    const circular: { self?: unknown } = {};
    circular.self = circular;
    expect(formatArg(circular)).toBe('[object Object]');
    const circularList: unknown[] = [1];
    circularList.push(circularList);
    expect(formatArg(circularList)).toBe('[object Array]');
  });
});

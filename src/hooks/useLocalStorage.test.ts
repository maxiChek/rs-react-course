import { beforeEach, describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns initial value when storage is empty', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'initial'));
    expect(result.current[0]).toBe('initial');
  });

  it('writes updates to localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'initial'));

    act(() => {
      result.current[1]('updated');
    });

    expect(result.current[0]).toBe('updated');
    expect(window.localStorage.getItem('test-key')).toBe('"updated"');
  });

  it('reads an existing value from localStorage', () => {
    window.localStorage.setItem('test-key', JSON.stringify({ city: 'Moscow' }));
    const { result } = renderHook(() => useLocalStorage('test-key', { city: 'None' }));
    expect(result.current[0]).toEqual({ city: 'Moscow' });
  });

  it('falls back to initial value on invalid JSON', () => {
    window.localStorage.setItem('broken-key', '{not-json');
    const { result } = renderHook(() => useLocalStorage('broken-key', 'fallback'));
    expect(result.current[0]).toBe('fallback');
  });
});

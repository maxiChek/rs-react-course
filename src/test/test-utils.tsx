import { render, type RenderOptions } from '@testing-library/react';
import { type ReactElement } from 'react';
import { vi } from 'vitest';
import { ThemeProvider } from '../context/ThemeContext';
import { useCartStore } from '../store/cartStore';

// jsdom does not implement matchMedia; provide a deterministic light-theme stub.
export function stubMatchMedia(dark = false): void {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: dark && query.includes('dark'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

export function resetAppState(): void {
  localStorage.clear();
  useCartStore.setState({ byId: {}, allIds: [] });
  document.documentElement.removeAttribute('data-theme');
  stubMatchMedia(false);
}

export function renderWithProviders(ui: ReactElement, options?: RenderOptions) {
  return render(<ThemeProvider>{ui}</ThemeProvider>, options);
}

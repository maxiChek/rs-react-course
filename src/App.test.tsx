import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { App } from './App';

// Smoke test — proves the Vitest + RTL + jsdom + jest-dom setup works.
// Replace / expand with real behavior tests as you build the app (see TASK.md, Feature 8).
describe('App', () => {
  it('renders the starting heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });
});

describe('App', () => {
  it('renders the starting heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });

  it('searches for a city and shows the weather card', async () => {
    window.localStorage.clear();

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [{ name: 'Moscow', latitude: 55.75, longitude: 37.62 }],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          current_weather: { temperature: 5, weathercode: 0 },
        }),
      });
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    fireEvent.change(screen.getByPlaceholderText(/enter city name/i), {
      target: { value: 'Moscow' },
    });
    fireEvent.click(screen.getByRole('button', { name: /search/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Moscow' })).toBeInTheDocument();
    });

    vi.unstubAllGlobals();
  });
});

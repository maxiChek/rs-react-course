import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { SavedLocationItem } from './SavedLocationItem';
import type { SavedLocation } from '../types';

vi.mock('../utils/weather', () => ({
  fetchWeather: vi.fn(),
  isAbortError: (err: unknown) =>
    typeof err === 'object' &&
    err !== null &&
    'name' in err &&
    (err as { name: string }).name === 'AbortError',
}));

import { fetchWeather } from '../utils/weather';

const baseLocation: SavedLocation = {
  id: 'loc-1',
  name: 'Moscow',
  latitude: 55.75,
  longitude: 37.62,
  units: 'metric',
  weather: { tempC: 5, code: 0, fetchedAt: 1000 },
  status: 'success',
};

describe('SavedLocationItem', () => {
  it('renders name, units and cached temperature', () => {
    render(<SavedLocationItem location={baseLocation} dispatch={vi.fn()} />);
    expect(screen.getByText(/Moscow \(metric\)/i)).toBeInTheDocument();
    expect(screen.getByText(/5°C/i)).toBeInTheDocument();
  });

  it('dispatches FETCH_START when Refetch is clicked', () => {
    const dispatch = vi.fn();
    render(<SavedLocationItem location={baseLocation} dispatch={dispatch} />);
    fireEvent.click(screen.getByRole('button', { name: /refetch/i }));
    expect(dispatch).toHaveBeenCalledWith({ type: 'FETCH_START', id: 'loc-1' });
  });

  it('dispatches REMOVE_LOCATION when Remove is clicked', () => {
    const dispatch = vi.fn();
    render(<SavedLocationItem location={baseLocation} dispatch={dispatch} />);
    fireEvent.click(screen.getByRole('button', { name: /remove/i }));
    expect(dispatch).toHaveBeenCalledWith({
      type: 'REMOVE_LOCATION',
      id: 'loc-1',
    });
  });

  it('fetches weather and dispatches FETCH_SUCCESS while loading', async () => {
    const dispatch = vi.fn();
    vi.mocked(fetchWeather).mockResolvedValue({
      tempC: 10,
      code: 1,
      fetchedAt: 3000,
    });

    render(
      <SavedLocationItem location={{ ...baseLocation, status: 'loading' }} dispatch={dispatch} />,
    );

    await waitFor(() => {
      expect(dispatch).toHaveBeenCalledWith({
        type: 'FETCH_SUCCESS',
        id: 'loc-1',
        weather: { tempC: 10, code: 1, fetchedAt: 3000 },
      });
    });
  });

  it('dispatches FETCH_ERROR when loading fails', async () => {
    const dispatch = vi.fn();
    vi.mocked(fetchWeather).mockRejectedValue(new Error('Network down'));

    render(
      <SavedLocationItem location={{ ...baseLocation, status: 'loading' }} dispatch={dispatch} />,
    );

    await waitFor(() => {
      expect(dispatch).toHaveBeenCalledWith({
        type: 'FETCH_ERROR',
        id: 'loc-1',
        error: 'Network down',
      });
    });
  });
});

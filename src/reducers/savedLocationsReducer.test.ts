import { describe, expect, it } from 'vitest';
import { savedLocationsReducer } from './savedLocationsReducer';
import type { SavedLocation, WeatherData } from '../types';

const baseLocation: SavedLocation = {
  id: 'loc-1',
  name: 'Moscow',
  latitude: 55.75,
  longitude: 37.62,
  units: 'metric',
  status: 'success',
  weather: { tempC: 5, code: 0, fetchedAt: 1000 },
};

const freshWeather: WeatherData = { tempC: 7, code: 1, fetchedAt: 2000 };

describe('savedLocationsReducer', () => {
  it('adds a location', () => {
    const next = savedLocationsReducer([], {
      type: 'ADD_LOCATION',
      location: baseLocation,
    });
    expect(next).toEqual([baseLocation]);
  });

  it('removes a location by id', () => {
    const next = savedLocationsReducer([baseLocation], {
      type: 'REMOVE_LOCATION',
      id: 'loc-1',
    });
    expect(next).toEqual([]);
  });

  it('marks a location as loading on FETCH_START', () => {
    const next = savedLocationsReducer([baseLocation], {
      type: 'FETCH_START',
      id: 'loc-1',
    });
    expect(next[0].status).toBe('loading');
    expect(next[0].error).toBeUndefined();
    expect(baseLocation.status).toBe('success');
  });

  it('updates weather and status on FETCH_SUCCESS', () => {
    const loading = {
      ...baseLocation,
      status: 'loading' as const,
      error: 'old error',
    };
    const next = savedLocationsReducer([loading], {
      type: 'FETCH_SUCCESS',
      id: 'loc-1',
      weather: freshWeather,
    });
    expect(next[0].status).toBe('success');
    expect(next[0].weather).toEqual(freshWeather);
    expect(next[0].error).toBeUndefined();
  });

  it('stores error while keeping cached weather on FETCH_ERROR', () => {
    const next = savedLocationsReducer([baseLocation], {
      type: 'FETCH_ERROR',
      id: 'loc-1',
      error: 'Network failed',
    });
    expect(next[0].status).toBe('error');
    expect(next[0].error).toBe('Network failed');
    expect(next[0].weather).toEqual(baseLocation.weather);
  });

  it('returns the same state for unknown action', () => {
    const state = [baseLocation];
    // @ts-expect-error testing default branch with an unknown action
    expect(savedLocationsReducer(state, { type: 'UNKNOWN' })).toBe(state);
  });
});

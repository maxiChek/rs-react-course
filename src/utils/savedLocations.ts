import type { Dispatch } from 'react';
import type { SavedLocationsAction } from '../reducers/savedLocationsReducer';
import type { SavedLocation, SearchResult } from '../types';
import { fetchWeather } from './weather';

export function createSavedLocation(result: SearchResult): SavedLocation {
  const id =
    typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  return {
    id,
    name: result.name,
    latitude: result.latitude,
    longitude: result.longitude,
    units: result.units,
    weather: result.weather,
    status: 'success',
  };
}

export async function refetchSavedLocation(
  dispatch: Dispatch<SavedLocationsAction>,
  location: SavedLocation,
): Promise<void> {
  dispatch({ type: 'FETCH_START', id: location.id });
  try {
    const weather = await fetchWeather(location.latitude, location.longitude, location.units);
    dispatch({ type: 'FETCH_SUCCESS', id: location.id, weather });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to refetch';
    dispatch({ type: 'FETCH_ERROR', id: location.id, error: message });
  }
}

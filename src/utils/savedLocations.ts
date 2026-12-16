import type { SavedLocation, SearchResult } from '../types';

export function createSavedLocation(result: SearchResult): SavedLocation {
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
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

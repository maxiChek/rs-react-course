import type { SavedLocation } from '../types';

interface SavedLocationsProps {
  locations: SavedLocation[];
  onRemove: (id: string) => void;
  onRefetch: (location: SavedLocation) => void;
}

export function SavedLocations({ locations, onRemove, onRefetch }: SavedLocationsProps) {
  if (locations.length === 0) {
    return <p>No saved locations</p>;
  }

  return (
    <ul>
      {locations.map((location) => {
        const unitLabel = location.units === 'metric' ? '°C' : '°F';
        return (
          <li key={location.id}>
            <span>
              {location.name} ({location.units}){location.status === 'loading' && ' — loading...'}
              {location.status === 'error' && ` — error: ${location.error ?? 'unknown'}`}
              {location.status === 'success' && location.weather && (
                <>
                  {' '}
                  — {location.weather.tempC}
                  {unitLabel}
                </>
              )}
            </span>
            <button type="button" onClick={() => onRefetch(location)}>
              Refetch
            </button>
            <button type="button" onClick={() => onRemove(location.id)}>
              Remove
            </button>
          </li>
        );
      })}
    </ul>
  );
}

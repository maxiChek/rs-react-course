import { useEffect, type Dispatch } from 'react';
import type { SavedLocation } from '../types';
import type { SavedLocationsAction } from '../reducers/savedLocationsReducer';
import { fetchWeather, isAbortError } from '../utils/weather';

interface SavedLocationItemProps {
  location: SavedLocation;
  dispatch: Dispatch<SavedLocationsAction>;
}

export function SavedLocationItem({ location, dispatch }: SavedLocationItemProps) {
  const { id, name, latitude, longitude, units, weather, status, error } = location;

  useEffect(() => {
    if (status !== 'loading') return;
    const controller = new AbortController();
    let ignore = false;

    fetchWeather(latitude, longitude, units, controller.signal)
      .then((nextWeather) => {
        if (!ignore) dispatch({ type: 'FETCH_SUCCESS', id, weather: nextWeather });
      })
      .catch((err: unknown) => {
        if (ignore || isAbortError(err)) return;
        const message = err instanceof Error ? err.message : 'Failed to refetch';
        dispatch({ type: 'FETCH_ERROR', id, error: message });
      });

    return () => {
      ignore = true;
      controller.abort();
    };
  }, [status, id, latitude, longitude, units, dispatch]);

  const unitLabel = units === 'metric' ? '°C' : '°F';

  return (
    <li>
      <span>
        {name} ({units}){status === 'loading' && ' — loading...'}
        {status === 'error' && ` — error: ${error ?? 'unknown'}`}
        {status === 'success' && weather && ` — ${weather.tempC}${unitLabel}`}
      </span>
      <button
        type="button"
        disabled={status === 'loading'}
        onClick={() => dispatch({ type: 'FETCH_START', id })}
      >
        Refetch
      </button>
      <button type="button" onClick={() => dispatch({ type: 'REMOVE_LOCATION', id })}>
        Remove
      </button>
    </li>
  );
}

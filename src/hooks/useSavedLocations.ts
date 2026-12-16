import { useEffect, useReducer } from 'react';
import { savedLocationsReducer } from '../reducers/savedLocationsReducer';
import { useLocalStorage } from './useLocalStorage';
import { createSavedLocation } from '../utils/savedLocations';
import type { SavedLocation, SearchResult } from '../types';

export function useSavedLocations() {
  const [persistedLocations, setPersistedLocations] = useLocalStorage<SavedLocation[]>(
    'saved-locations',
    [],
  );
  const [savedLocations, dispatch] = useReducer(savedLocationsReducer, persistedLocations);

  useEffect(() => {
    setPersistedLocations(savedLocations);
  }, [savedLocations, setPersistedLocations]);

  const saveLocation = (result: SearchResult) => {
    dispatch({ type: 'ADD_LOCATION', location: createSavedLocation(result) });
  };

  return { savedLocations, dispatch, saveLocation };
}

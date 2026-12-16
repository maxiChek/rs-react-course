import type { Dispatch } from 'react';
import type { SavedLocation } from '../types';
import type { SavedLocationsAction } from '../reducers/savedLocationsReducer';
import { SavedLocationItem } from './SavedLocationItem';

interface SavedLocationsProps {
  locations: SavedLocation[];
  dispatch: Dispatch<SavedLocationsAction>;
}

export function SavedLocations({ locations, dispatch }: SavedLocationsProps) {
  if (locations.length === 0) {
    return <p>No saved locations</p>;
  }

  return (
    <ul>
      {locations.map((location) => (
        <SavedLocationItem key={location.id} location={location} dispatch={dispatch} />
      ))}
    </ul>
  );
}

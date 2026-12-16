import type { Dispatch } from 'react';
import type { SavedLocation } from '../types';
import type { SavedLocationsAction } from '../reducers/savedLocationsReducer';
import { SavedLocations } from './SavedLocations';

interface SavedLocationsSectionProps {
  locations: SavedLocation[];
  dispatch: Dispatch<SavedLocationsAction>;
}

export function SavedLocationsSection({ locations, dispatch }: SavedLocationsSectionProps) {
  return (
    <section aria-label="Saved locations">
      <h2>Saved locations</h2>
      <SavedLocations locations={locations} dispatch={dispatch} />
    </section>
  );
}

import type { SavedLocation } from '../types';
import { SavedLocations } from './SavedLocations';

interface SavedLocationsSectionProps {
  locations: SavedLocation[];
  onRemove: (id: string) => void;
  onRefetch: (location: SavedLocation) => void;
}

export function SavedLocationsSection({
  locations,
  onRemove,
  onRefetch,
}: SavedLocationsSectionProps) {
  return (
    <section aria-label="Saved locations">
      <h2>Saved locations</h2>
      <SavedLocations locations={locations} onRemove={onRemove} onRefetch={onRefetch} />
    </section>
  );
}

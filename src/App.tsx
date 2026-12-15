/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { useEffect, useReducer } from 'react';
import { SearchForm } from './components/SearchForm';
import { WeatherResults } from './components/WeatherResults';
import { SavedLocationsSection } from './components/SavedLocationsSection';
import { savedLocationsReducer } from './reducers/savedLocationsReducer';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useWeatherSearch } from './hooks/useWeatherSearch';
import { createSavedLocation, refetchSavedLocation } from './utils/savedLocations';
import type { SavedLocation } from './types';

export function App() {
  const { city, setCity, units, setUnits, loading, error, result, handleSearch } =
    useWeatherSearch();
  const [persistedLocations, setPersistedLocations] = useLocalStorage<SavedLocation[]>(
    'saved-locations',
    [],
  );
  const [savedLocations, dispatch] = useReducer(savedLocationsReducer, persistedLocations);

  useEffect(() => {
    setPersistedLocations(savedLocations);
  }, [savedLocations, setPersistedLocations]);

  const handleSave = () => {
    if (result) {
      dispatch({ type: 'ADD_LOCATION', location: createSavedLocation(result) });
    }
  };

  const handleRemove = (id: string) => {
    dispatch({ type: 'REMOVE_LOCATION', id });
  };

  const handleRefetch = (location: SavedLocation) => {
    void refetchSavedLocation(dispatch, location);
  };

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <section aria-label="Search">
        <SearchForm
          city={city}
          units={units}
          loading={loading}
          onCityChange={setCity}
          onUnitsChange={setUnits}
          onSubmit={handleSearch}
        />
      </section>
      <WeatherResults loading={loading} error={error} result={result} onSave={handleSave} />
      <SavedLocationsSection
        locations={savedLocations}
        onRemove={handleRemove}
        onRefetch={handleRefetch}
      />
    </main>
  );
}

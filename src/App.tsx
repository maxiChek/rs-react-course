/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { useReducer, useState } from 'react';
import { SearchForm } from './components/SearchForm';
import { WeatherResults } from './components/WeatherResults';
import { SavedLocations } from './components/SavedLocations';
import { savedLocationsReducer } from './reducers/savedLocationsReducer';
import { fetchWeather, searchWeather } from './utils/weather';
import type { SavedLocation, SearchResult, Units } from './types';

export function App() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [savedLocations, dispatch] = useReducer(savedLocationsReducer, []);

  const handleSearch = async () => {
    const trimmed = city.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      setResult(await searchWeather(trimmed, units));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!result) return;
    const location: SavedLocation = {
      id: crypto.randomUUID(),
      ...result,
      status: 'success',
    };
    dispatch({ type: 'ADD_LOCATION', location });
  };

  const handleRemove = (id: string) => dispatch({ type: 'REMOVE_LOCATION', id });

  const handleRefetch = async (loc: SavedLocation) => {
    dispatch({ type: 'FETCH_START', id: loc.id });
    try {
      const weather = await fetchWeather(loc.latitude, loc.longitude, loc.units);
      dispatch({ type: 'FETCH_SUCCESS', id: loc.id, weather });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to refetch';
      dispatch({ type: 'FETCH_ERROR', id: loc.id, error: message });
    }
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
      <section aria-label="Saved locations">
        <h2>Saved locations</h2>
        <SavedLocations
          locations={savedLocations}
          onRemove={handleRemove}
          onRefetch={handleRefetch}
        />
      </section>
    </main>
  );
}

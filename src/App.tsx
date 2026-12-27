/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { ErrorBoundary } from './components/ErrorBoundary';
import { SearchForm } from './components/SearchForm';
import { WeatherResults } from './components/WeatherResults';
import { SavedLocationsSection } from './components/SavedLocationsSection';
import { TestErrorButton } from './components/TestErrorButton';
import { useWeatherSearch } from './hooks/useWeatherSearch';
import { useSavedLocations } from './hooks/useSavedLocations';
import './App.css';

export function App() {
  const { city, setCity, units, setUnits, loading, error, result, handleSearch } =
    useWeatherSearch();
  const { savedLocations, dispatch, saveLocation } = useSavedLocations();

  const handleSave = () => {
    if (result) {
      saveLocation(result);
    }
  };

  return (
    <ErrorBoundary>
      <main className="app">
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
        <SavedLocationsSection locations={savedLocations} dispatch={dispatch} />
        <TestErrorButton />
      </main>
    </ErrorBoundary>
  );
}

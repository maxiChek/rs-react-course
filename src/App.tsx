/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { useState, type FormEvent } from 'react';
import { WeatherCard } from './components/WeatherCard';
import type { SearchResult, Units } from './types';

interface SearchFormProps {
  city: string;
  units: Units;
  loading: boolean;
  onCityChange: (city: string) => void;
  onUnitsChange: (units: Units) => void;
  onSubmit: () => void;
}

function SearchForm({
  city,
  units,
  loading,
  onCityChange,
  onUnitsChange,
  onSubmit,
}: SearchFormProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  const handleUnitsChange = (value: string) => {
    if (value === 'metric' || value === 'imperial') {
      onUnitsChange(value);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Enter city"
        value={city}
        onChange={(event) => onCityChange(event.target.value)}
      />
      <select
        value={units}
        onChange={(event) => handleUnitsChange(event.target.value)}
        aria-label="Units"
      >
        <option value="metric">Metric (°C)</option>
        <option value="imperial">Imperial (°F)</option>
      </select>
      <button type="submit" disabled={loading}>
        {loading ? 'Searching...' : 'Search'}
      </button>
    </form>
  );
}

async function geocodeCity(
  city: string,
): Promise<{ name: string; latitude: number; longitude: number }> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to look up the city');
  }
  const data: unknown = await response.json();
  const results = (
    data as {
      results?: Array<{ name: string; latitude: number; longitude: number }>;
    }
  ).results;
  if (!results || results.length === 0) {
    throw new Error('City not found');
  }
  const first = results[0];
  return {
    name: first.name,
    latitude: first.latitude,
    longitude: first.longitude,
  };
}

async function fetchWeather(latitude: number, longitude: number, units: Units) {
  const tempUnit = units === 'metric' ? 'celsius' : 'fahrenheit';
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&temperature_unit=${tempUnit}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to load weather');
  }
  const data: unknown = await response.json();
  const current = (data as { current_weather?: { temperature: number; weathercode: number } })
    .current_weather;
  if (!current) {
    throw new Error('Weather data is unavailable');
  }
  return {
    tempC: current.temperature,
    code: current.weathercode,
    fetchedAt: Date.now(),
  };
}

export function App() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SearchResult | null>(null);

  const handleSearch = async () => {
    const trimmed = city.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);

    try {
      const location = await geocodeCity(trimmed);
      const weather = await fetchWeather(location.latitude, location.longitude, units);
      setResult({ ...location, units, weather });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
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

      <section aria-label="Results">
        {loading && <p>Loading weather...</p>}
        {error && <p role="alert">{error}</p>}
        {result && <WeatherCard result={result} />}
        {!loading && !error && !result && <p>No search yet.</p>}
      </section>
    </main>
  );
}

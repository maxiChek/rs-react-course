/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { useState, type FormEvent } from 'react';

type Units = 'metric' | 'imperial';

interface SearchQuery {
  city: string;
  units: Units;
}

interface SearchFormProps {
  city: string;
  units: Units;
  onCityChange: (city: string) => void;
  onUnitsChange: (units: Units) => void;
  onSubmit: () => void;
}

function SearchForm({ city, units, onCityChange, onUnitsChange, onSubmit }: SearchFormProps) {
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
      <button type="submit">Search</button>
    </form>
  );
}

export function App() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [lastSearch, setLastSearch] = useState<SearchQuery | null>(null);

  const handleSearch = () => {
    const trimmedCity = city.trim();
    if (!trimmedCity) {
      return;
    }

    // Feature 3/4 will use this query to fetch weather and save the location.
    setLastSearch({ city: trimmedCity, units });
  };

  return (
    <main>
      <h1>Weather Dashboard</h1>

      <section aria-label="Search">
        <SearchForm
          city={city}
          units={units}
          onCityChange={setCity}
          onUnitsChange={setUnits}
          onSubmit={handleSearch}
        />
      </section>

      <section aria-label="Results">
        {lastSearch ? (
          <p>
            Ready to search: {lastSearch.city} ({lastSearch.units})
          </p>
        ) : (
          <p>No search yet.</p>
        )}
      </section>
    </main>
  );
}

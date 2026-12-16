import type { FormEvent } from 'react';
import type { Units } from '../types';

interface SearchFormProps {
  city: string;
  units: Units;
  loading: boolean;
  onCityChange: (city: string) => void;
  onUnitsChange: (units: Units) => void;
  onSubmit: () => void;
}

export function SearchForm({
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
      <label>
        City:
        <input
          type="text"
          placeholder="Enter city name"
          value={city}
          onChange={(event) => onCityChange(event.target.value)}
        />
      </label>
      <label>
        Units:
        <select
          value={units}
          onChange={(event) => handleUnitsChange(event.target.value)}
          aria-label="Units"
        >
          <option value="metric">metric (°C)</option>
          <option value="imperial">imperial (°F)</option>
        </select>
      </label>
      <button type="submit" disabled={loading}>
        {loading ? 'Searching...' : 'Search'}
      </button>
    </form>
  );
}

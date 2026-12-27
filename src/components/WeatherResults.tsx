import type { SearchResult } from '../types';
import { WeatherCard } from './WeatherCard';

interface WeatherResultsProps {
  loading: boolean;
  error: string | null;
  result: SearchResult | null;
  onSave: () => void;
}

export function WeatherResults({ loading, error, result, onSave }: WeatherResultsProps) {
  return (
    <section aria-label="Results">
      {loading && <p>Loading weather...</p>}
      {error && <p role="alert">{error}</p>}
      {result && <WeatherCard result={result} onSave={onSave} />}
      {!loading && !error && !result && <p>No search yet.</p>}
    </section>
  );
}

import { useEffect, useState } from 'react';
import { searchWeather, isAbortError } from '../utils/weather';
import type { SearchResult, Units } from '../types';

interface SearchQuery {
  city: string;
  units: Units;
  requestId: number;
}

export function useWeatherSearch() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [query, setQuery] = useState<SearchQuery | null>(null);

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    let ignore = false;

    searchWeather(query.city, query.units, controller.signal)
      .then((nextResult) => {
        if (!ignore) setResult(nextResult);
      })
      .catch((err: unknown) => {
        if (ignore || isAbortError(err)) return;
        setError(err instanceof Error ? err.message : 'Something went wrong');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
      controller.abort();
    };
  }, [query]);

  const handleSearch = () => {
    const trimmed = city.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    setQuery({ city: trimmed, units, requestId: Date.now() });
  };

  return {
    city,
    setCity,
    units,
    setUnits,
    loading,
    error,
    result,
    handleSearch,
  };
}

import { useState } from 'react';
import { searchWeather } from '../utils/weather';
import type { SearchResult, Units } from '../types';

export function useWeatherSearch() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SearchResult | null>(null);

  const handleSearch = async () => {
    const trimmed = city.trim();
    if (!trimmed) {
      return;
    }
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

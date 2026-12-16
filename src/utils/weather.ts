import type { SearchResult, Units, WeatherData } from '../types';

export interface GeocodeResult {
  name: string;
  latitude: number;
  longitude: number;
}

export function isAbortError(err: unknown): boolean {
  return typeof err === 'object' && err !== null && 'name' in err && err.name === 'AbortError';
}

export async function geocodeCity(city: string, signal?: AbortSignal): Promise<GeocodeResult> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error('Failed to look up the city');
  }
  const data: unknown = await response.json();
  const results = (data as { results?: GeocodeResult[] }).results;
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

export async function fetchWeather(
  latitude: number,
  longitude: number,
  units: Units,
  signal?: AbortSignal,
): Promise<WeatherData> {
  const tempUnit = units === 'metric' ? 'celsius' : 'fahrenheit';
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&temperature_unit=${tempUnit}`;
  const response = await fetch(url, { signal });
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

export async function searchWeather(
  city: string,
  units: Units,
  signal?: AbortSignal,
): Promise<SearchResult> {
  const location = await geocodeCity(city, signal);
  const weather = await fetchWeather(location.latitude, location.longitude, units, signal);
  return { ...location, units, weather };
}

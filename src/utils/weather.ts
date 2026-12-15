import type { SearchResult, Units, WeatherData } from '../types';

export interface GeocodeResult {
  name: string;
  latitude: number;
  longitude: number;
}

export async function geocodeCity(city: string): Promise<GeocodeResult> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
  const response = await fetch(url);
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
): Promise<WeatherData> {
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

export async function searchWeather(city: string, units: Units): Promise<SearchResult> {
  const location = await geocodeCity(city);
  const weather = await fetchWeather(location.latitude, location.longitude, units);
  return { ...location, units, weather };
}

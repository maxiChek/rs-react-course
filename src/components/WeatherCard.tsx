import type { SearchResult } from '../types';

interface WeatherCardProps {
  result: SearchResult;
  onSave: () => void;
}

const WEATHER_CODES: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  51: 'Light drizzle',
  61: 'Slight rain',
  71: 'Slight snow',
  95: 'Thunderstorm',
};

function describeCode(code: number): string {
  return WEATHER_CODES[code] ?? 'Unknown conditions';
}

export function WeatherCard({ result, onSave }: WeatherCardProps) {
  const { name, units, weather } = result;
  const unitLabel = units === 'metric' ? '°C' : '°F';

  return (
    <div className="weather-card">
      <h2>{name}</h2>
      <p>
        {weather.tempC}
        {unitLabel} — {describeCode(weather.code)}
      </p>
      <button type="button" onClick={onSave}>
        Save location
      </button>
    </div>
  );
}

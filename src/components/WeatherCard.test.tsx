import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { WeatherCard } from './WeatherCard';
import type { SearchResult } from '../types';

const result: SearchResult = {
  name: 'Moscow',
  latitude: 55.75,
  longitude: 37.62,
  units: 'metric',
  weather: { tempC: 5, code: 0, fetchedAt: 1000 },
};

describe('WeatherCard', () => {
  it('renders city name, temperature and description', () => {
    render(<WeatherCard result={result} onSave={vi.fn()} />);
    expect(screen.getByRole('heading', { name: 'Moscow' })).toBeInTheDocument();
    expect(screen.getByText(/5°C/i)).toBeInTheDocument();
    expect(screen.getByText(/clear sky/i)).toBeInTheDocument();
  });

  it('calls onSave when Save location is clicked', () => {
    const onSave = vi.fn();
    render(<WeatherCard result={result} onSave={onSave} />);
    fireEvent.click(screen.getByRole('button', { name: /save location/i }));
    expect(onSave).toHaveBeenCalledTimes(1);
  });
});

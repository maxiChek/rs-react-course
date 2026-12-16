import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { WeatherResults } from './WeatherResults';
import type { SearchResult } from '../types';

const result: SearchResult = {
  name: 'London',
  latitude: 51.5,
  longitude: -0.12,
  units: 'imperial',
  weather: { tempC: 50, code: 2, fetchedAt: 1000 },
};

describe('WeatherResults', () => {
  it('shows loading state', () => {
    render(<WeatherResults loading error={null} result={null} onSave={vi.fn()} />);
    expect(screen.getByText(/loading weather/i)).toBeInTheDocument();
  });

  it('shows human-readable error', () => {
    render(
      <WeatherResults loading={false} error="City not found" result={null} onSave={vi.fn()} />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('City not found');
  });

  it('renders the weather card when result exists', () => {
    render(<WeatherResults loading={false} error={null} result={result} onSave={vi.fn()} />);
    expect(screen.getByRole('heading', { name: 'London' })).toBeInTheDocument();
  });

  it('shows placeholder when nothing happened yet', () => {
    render(<WeatherResults loading={false} error={null} result={null} onSave={vi.fn()} />);
    expect(screen.getByText(/no search yet/i)).toBeInTheDocument();
  });
});

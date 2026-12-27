import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { SearchForm } from './SearchForm';

function renderForm(overrides?: {
  loading?: boolean;
  onSubmit?: () => void;
  onCityChange?: (city: string) => void;
  onUnitsChange?: (units: 'metric' | 'imperial') => void;
}) {
  const props = {
    city: '',
    units: 'metric' as const,
    loading: overrides?.loading ?? false,
    onCityChange: overrides?.onCityChange ?? vi.fn(),
    onUnitsChange: overrides?.onUnitsChange ?? vi.fn(),
    onSubmit: overrides?.onSubmit ?? vi.fn(),
  };
  render(<SearchForm {...props} />);
  return props;
}

describe('SearchForm', () => {
  it('calls onCityChange when typing in the city input', () => {
    const { onCityChange } = renderForm();
    fireEvent.change(screen.getByPlaceholderText(/enter city name/i), {
      target: { value: 'Moscow' },
    });
    expect(onCityChange).toHaveBeenCalledWith('Moscow');
  });

  it('calls onUnitsChange when selecting imperial units', () => {
    const { onUnitsChange } = renderForm();
    fireEvent.change(screen.getByLabelText(/units/i), {
      target: { value: 'imperial' },
    });
    expect(onUnitsChange).toHaveBeenCalledWith('imperial');
  });

  it('calls onSubmit when the form is submitted', () => {
    const { onSubmit } = renderForm();
    fireEvent.click(screen.getByRole('button', { name: /search/i }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('disables the button and shows Searching while loading', () => {
    renderForm({ loading: true });
    const button = screen.getByRole('button', { name: /searching/i });
    expect(button).toBeDisabled();
  });
});

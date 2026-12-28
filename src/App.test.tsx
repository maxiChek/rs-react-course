import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { screen, waitFor, fireEvent, within } from '@testing-library/react';
import { App } from './App';
import { renderWithProviders, resetAppState } from './test/test-utils';

const mockProducts = [
  { id: 1, title: 'Backpack', price: 100, image: 'a.png' },
  { id: 2, title: 'Shirt', price: 20, image: 'b.png' },
];

beforeEach(() => {
  resetAppState();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function stubFetchSuccess() {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockProducts),
    }),
  );
}

describe('App', () => {
  it('shows a loading state while fetching', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => {})),
    );
    renderWithProviders(<App />);
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('renders products after a successful fetch', async () => {
    stubFetchSuccess();
    renderWithProviders(<App />);
    expect(await screen.findByText('Backpack')).toBeInTheDocument();
    expect(screen.getByText('Shirt')).toBeInTheDocument();
  });

  it('shows an error alert when fetch fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));
    renderWithProviders(<App />);
    expect(await screen.findByRole('alert')).toHaveTextContent('network down');
  });

  it('adding a product updates the cart flyout', async () => {
    stubFetchSuccess();
    renderWithProviders(<App />);
    const addBtn = await screen.findByRole('button', {
      name: /add backpack to cart/i,
    });
    fireEvent.click(addBtn);
    const flyout = screen.getByRole('complementary', { name: /cart summary/i });
    await waitFor(() => expect(within(flyout).getByText(/Cart: 1 item\b/)).toBeInTheDocument());
    expect(within(flyout).getByText('$100.00')).toBeInTheDocument();
  });

  it('empty cart message appears before any additions', async () => {
    stubFetchSuccess();
    renderWithProviders(<App />);
    await screen.findByText('Backpack');
    expect(screen.getByText('Cart is empty.')).toBeInTheDocument();
  });
});

import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CartFlyout } from './CartFlyout';
import { useCartStore } from '../store/cartStore';

const itemA = { id: 1, title: 'A', price: 10, image: 'a.png' };

beforeEach(() => {
  localStorage.clear();
  useCartStore.setState({ byId: {}, allIds: [] });
});

describe('CartFlyout', () => {
  it('shows 0 items and $0.00 when empty', () => {
    render(<CartFlyout />);
    expect(screen.getByText(/Cart: 0 items/)).toBeInTheDocument();
    expect(screen.getByText('$0.00')).toBeInTheDocument();
  });

  it('uses singular "item" for count 1', () => {
    useCartStore.getState().addItem(itemA);
    render(<CartFlyout />);
    expect(screen.getByText(/Cart: 1 item\b/)).toBeInTheDocument();
    expect(screen.getByText('$10.00')).toBeInTheDocument();
  });

  it('uses plural "items" for count > 1', () => {
    useCartStore.getState().addItem(itemA);
    useCartStore.getState().addItem(itemA);
    render(<CartFlyout />);
    expect(screen.getByText(/Cart: 2 items/)).toBeInTheDocument();
    expect(screen.getByText('$20.00')).toBeInTheDocument();
  });
});

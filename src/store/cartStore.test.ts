import { describe, it, expect, beforeEach } from 'vitest';
import {
  useCartStore,
  selectCartItems,
  selectCartCount,
  selectCartTotal,
  selectItemQuantity,
} from './cartStore';

const itemA = { id: 1, title: 'A', price: 10, image: 'a.png' };
const itemB = { id: 2, title: 'B', price: 20, image: 'b.png' };

beforeEach(() => {
  localStorage.clear();
  useCartStore.setState({ byId: {}, allIds: [] });
});

describe('cartStore actions', () => {
  it('adds a new item with quantity 1', () => {
    useCartStore.getState().addItem(itemA);
    const s = useCartStore.getState();
    expect(s.byId[1]).toEqual({ ...itemA, quantity: 1 });
    expect(s.allIds).toEqual([1]);
  });

  it('increments quantity when adding an existing item', () => {
    useCartStore.getState().addItem(itemA);
    useCartStore.getState().addItem(itemA);
    const s = useCartStore.getState();
    expect(s.byId[1].quantity).toBe(2);
    expect(s.allIds).toEqual([1]);
  });

  it('removes an item by id and preserves order of the rest', () => {
    useCartStore.getState().addItem(itemA);
    useCartStore.getState().addItem(itemB);
    useCartStore.getState().removeItem(1);
    const s = useCartStore.getState();
    expect(s.byId[1]).toBeUndefined();
    expect(s.byId[2]).toBeDefined();
    expect(s.allIds).toEqual([2]);
  });

  it('setQuantity updates an existing item quantity', () => {
    useCartStore.getState().addItem(itemA);
    useCartStore.getState().setQuantity(1, 5);
    expect(useCartStore.getState().byId[1].quantity).toBe(5);
  });

  it('setQuantity(0) removes the item', () => {
    useCartStore.getState().addItem(itemA);
    useCartStore.getState().setQuantity(1, 0);
    expect(useCartStore.getState().byId[1]).toBeUndefined();
    expect(useCartStore.getState().allIds).toEqual([]);
  });

  it('setQuantity for unknown id is a no-op', () => {
    useCartStore.getState().setQuantity(999, 3);
    expect(useCartStore.getState().byId).toEqual({});
    expect(useCartStore.getState().allIds).toEqual([]);
  });

  it('clearCart empties the cart', () => {
    useCartStore.getState().addItem(itemA);
    useCartStore.getState().addItem(itemB);
    useCartStore.getState().clearCart();
    expect(useCartStore.getState().byId).toEqual({});
    expect(useCartStore.getState().allIds).toEqual([]);
  });
});

describe('cartStore selectors', () => {
  it('selectCartItems returns items in allIds order', () => {
    useCartStore.getState().addItem(itemA);
    useCartStore.getState().addItem(itemB);
    const items = selectCartItems(useCartStore.getState());
    expect(items.map((i) => i.id)).toEqual([1, 2]);
  });

  it('selectCartCount sums quantities', () => {
    useCartStore.getState().addItem(itemA);
    useCartStore.getState().addItem(itemA);
    useCartStore.getState().addItem(itemB);
    expect(selectCartCount(useCartStore.getState())).toBe(3);
  });

  it('selectCartTotal sums price * quantity', () => {
    useCartStore.getState().addItem(itemA); // 2 × 10 = 20
    useCartStore.getState().addItem(itemA);
    useCartStore.getState().addItem(itemB); // 1 × 20 = 20
    expect(selectCartTotal(useCartStore.getState())).toBe(40);
  });

  it('selectItemQuantity returns quantity or 0', () => {
    useCartStore.getState().addItem(itemA);
    expect(selectItemQuantity(1)(useCartStore.getState())).toBe(1);
    expect(selectItemQuantity(999)(useCartStore.getState())).toBe(0);
  });
});

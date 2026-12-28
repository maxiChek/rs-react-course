import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CartItem = {
  id: number;
  title: string;
  price: number;
  image: string;
  quantity: number;
};

type CartState = {
  byId: Record<number, CartItem>;
  allIds: number[];
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (id: number) => void;
  setQuantity: (id: number, quantity: number) => void;
  clearCart: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      byId: {},
      allIds: [],
      addItem: (item) =>
        set((state) => {
          const existing = state.byId[item.id];
          if (existing) {
            return {
              byId: {
                ...state.byId,
                [item.id]: { ...existing, quantity: existing.quantity + 1 },
              },
            };
          }
          return {
            byId: { ...state.byId, [item.id]: { ...item, quantity: 1 } },
            allIds: [...state.allIds, item.id],
          };
        }),
      removeItem: (id) =>
        set((state) => {
          const { [id]: _removed, ...restById } = state.byId;
          return {
            byId: restById,
            allIds: state.allIds.filter((i) => i !== id),
          };
        }),
      setQuantity: (id, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            const { [id]: _removed, ...restById } = state.byId;
            return {
              byId: restById,
              allIds: state.allIds.filter((i) => i !== id),
            };
          }
          const item = state.byId[id];
          if (!item) return state;
          return { byId: { ...state.byId, [id]: { ...item, quantity } } };
        }),
      clearCart: () => set({ byId: {}, allIds: [] }),
    }),
    {
      name: 'cart-storage',
      merge: (persisted, current) => {
        // Guard against corrupted localStorage: reject state that doesn't match the expected shape
        if (!persisted || typeof persisted !== 'object') return current;
        const p = persisted as Record<string, unknown>;
        const byId = p.byId;
        const allIds = p.allIds;
        const validById = byId !== null && typeof byId === 'object' && !Array.isArray(byId);
        const validAllIds = Array.isArray(allIds) && allIds.every((id) => typeof id === 'number');
        if (!validById || !validAllIds) return current;
        return {
          ...current,
          byId: byId as CartState['byId'],
          allIds: allIds as number[],
        };
      },
    },
  ),
);

// Derived selectors (pure functions of state — never stored)
export const selectCartItems = (state: CartState): CartItem[] =>
  state.allIds.map((id) => state.byId[id]);

export const selectCartCount = (state: CartState): number =>
  state.allIds.reduce((sum, id) => sum + state.byId[id].quantity, 0);

export const selectCartTotal = (state: CartState): number =>
  state.allIds.reduce((sum, id) => sum + state.byId[id].price * state.byId[id].quantity, 0);

export const selectItemQuantity =
  (id: number) =>
  (state: CartState): number =>
    state.byId[id]?.quantity ?? 0;

import { useCartStore, selectCartCount, selectCartTotal } from '../store/cartStore';

export function CartFlyout() {
  const count = useCartStore(selectCartCount);
  const total = useCartStore(selectCartTotal);

  return (
    <aside className="cart-flyout" aria-live="polite" aria-label="Cart summary">
      <span>
        Cart: {count} {count === 1 ? 'item' : 'items'}
      </span>
      <span>${total.toFixed(2)}</span>
    </aside>
  );
}

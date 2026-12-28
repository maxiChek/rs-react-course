/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to build the
 * whole Mini-shop here — read docs/TASK.md, plan the approach with your assistant, and
 * build it in small, understood steps. Replace this component as you go, and
 * record each decision in CHANGELOG.md.
 */
import { useProducts, type Product } from './hooks/useProducts';
import { useShallow } from 'zustand/react/shallow';
import {
  useCartStore,
  selectCartCount,
  selectCartItems,
  selectCartTotal,
  selectItemQuantity,
} from './store/cartStore';
import { CartFlyout } from './components/CartFlyout';
import { ThemeToggle } from './components/ThemeToggle';
import './App.css';

function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem);
  const quantity = useCartStore(selectItemQuantity(product.id));

  return (
    <li className="product-card">
      <img src={product.image} alt={product.title} width={80} height={80} />
      <div className="product-info">
        <h3>{product.title}</h3>
        <p>${product.price.toFixed(2)}</p>
      </div>
      <button onClick={() => addItem(product)} aria-label={`Add ${product.title} to cart`}>
        Add to cart{quantity > 0 ? ` (${quantity})` : ''}
      </button>
    </li>
  );
}

function Cart() {
  const items = useCartStore(useShallow(selectCartItems));
  const count = useCartStore(selectCartCount);
  const total = useCartStore(selectCartTotal);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);

  if (items.length === 0) {
    return (
      <section className="cart">
        <h2>Cart</h2>
        <p>Cart is empty.</p>
      </section>
    );
  }

  return (
    <section className="cart">
      <h2>Cart ({count})</h2>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <span>
              {item.title} — ${item.price.toFixed(2)} × {item.quantity}
            </span>
            <div className="cart-controls">
              <button
                aria-label={`Decrease ${item.title}`}
                onClick={() => setQuantity(item.id, item.quantity - 1)}
              >
                −
              </button>
              <button
                aria-label={`Increase ${item.title}`}
                onClick={() => setQuantity(item.id, item.quantity + 1)}
              >
                +
              </button>
              <button aria-label={`Remove ${item.title}`} onClick={() => removeItem(item.id)}>
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
      <p>
        <strong>Total: ${total.toFixed(2)}</strong>
      </p>
      <button onClick={clearCart}>Clear cart</button>
    </section>
  );
}

export function App() {
  const { products, loading, error } = useProducts();

  return (
    <div className="app">
      <header className="app-header">
        <h1>Mini-shop</h1>
        <ThemeToggle />
      </header>
      <CartFlyout />
      <Cart />
      <section className="products">
        <h2>Products</h2>
        {loading && <p>Loading…</p>}
        {error && <p role="alert">{error}</p>}
        {!loading && !error && (
          <ul>
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

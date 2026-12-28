import { useEffect, useState } from 'react';

export type Product = {
  id: number;
  title: string;
  price: number;
  image: string;
};

type State = {
  products: Product[];
  loading: boolean;
  error: string | null;
};

export function useProducts(): State {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('https://fakestoreapi.com/products')
      .then((r) => {
        if (!r.ok) throw new Error(`Failed to load products (${r.status})`);
        return r.json();
      })
      .then((data: Product[]) => {
        if (!cancelled) setProducts(data);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Unknown error');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { products, loading, error };
}

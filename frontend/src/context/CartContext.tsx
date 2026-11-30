import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { effectivePrice } from '../lib/domain';
import { readJSON, STORAGE_KEYS, writeJSON } from '../lib/storage';
import type { Product } from '../types/api';

export interface CartItem {
  produtoId: number;
  nome: string;
  descricao: string | null;
  /** Preço efetivo (com desconto, se houver) — mesmo critério da API. */
  preco: number;
  precoOriginal: number;
  estoque: number;
  quantidade: number;
}

interface CartContextValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  /** Identifica o conteúdo do carrinho (para saber se um pedido criado ainda corresponde a ele). */
  signature: string;
  quantityOf: (produtoId: number) => number;
  add: (product: Product, qty?: number) => void;
  setQuantity: (produtoId: number, qty: number) => void;
  remove: (produtoId: number) => void;
  clear: () => void;
  syncWithProducts: (products: Product[]) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const fromProduct = (p: Product, quantidade: number): CartItem => ({
  produtoId: p.id,
  nome: p.nome,
  descricao: p.descricao,
  preco: effectivePrice(p),
  precoOriginal: p.preco,
  estoque: p.estoque ?? 0,
  quantidade,
});

export function CartProvider({ children }: { children: ReactNode }) {
  // Persistido em localStorage: sobrevive a recarregar a página, login, logout e sessão expirada.
  const [items, setItems] = useState<CartItem[]>(() => readJSON<CartItem[]>(STORAGE_KEYS.cart, []));

  useEffect(() => writeJSON(STORAGE_KEYS.cart, items), [items]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.cart) setItems(readJSON<CartItem[]>(STORAGE_KEYS.cart, []));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const add = useCallback((product: Product, qty = 1) => {
    setItems((prev) => {
      const max = product.estoque ?? 0;
      if (max <= 0) return prev;
      const existing = prev.find((i) => i.produtoId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.produtoId === product.id ? { ...fromProduct(product, Math.min(max, i.quantidade + qty)) } : i,
        );
      }
      return [...prev, fromProduct(product, Math.min(max, qty))];
    });
  }, []);

  const setQuantity = useCallback((produtoId: number, qty: number) => {
    setItems((prev) =>
      prev
        .map((i) => (i.produtoId === produtoId ? { ...i, quantidade: Math.max(0, Math.min(i.estoque, qty)) } : i))
        .filter((i) => i.quantidade > 0),
    );
  }, []);

  const remove = useCallback((produtoId: number) => setItems((prev) => prev.filter((i) => i.produtoId !== produtoId)), []);
  const clear = useCallback(() => setItems([]), []);

  /** Atualiza preço/estoque dos itens com os dados mais recentes do catálogo. */
  const syncWithProducts = useCallback((products: Product[]) => {
    const byId = new Map(products.map((p) => [p.id, p]));
    setItems((prev) => {
      let changed = false;
      const next = prev.map((i) => {
        const p = byId.get(i.produtoId);
        if (!p) return i;
        const updated = fromProduct(p, Math.min(i.quantidade, Math.max(p.estoque ?? 0, 0)) || i.quantidade);
        if (
          updated.preco !== i.preco ||
          updated.estoque !== i.estoque ||
          updated.nome !== i.nome ||
          updated.quantidade !== i.quantidade
        ) {
          changed = true;
          return updated;
        }
        return i;
      });
      return changed ? next : prev;
    });
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((s, i) => s + i.quantidade, 0);
    const subtotal = Math.round(items.reduce((s, i) => s + i.preco * i.quantidade, 0) * 100) / 100;
    const signature = items
      .map((i) => `${i.produtoId}x${i.quantidade}`)
      .sort()
      .join('|');
    return {
      items,
      count,
      subtotal,
      signature,
      quantityOf: (id) => items.find((i) => i.produtoId === id)?.quantidade ?? 0,
      add,
      setQuantity,
      remove,
      clear,
      syncWithProducts,
    };
  }, [items, add, setQuantity, remove, clear, syncWithProducts]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart fora do CartProvider');
  return ctx;
}

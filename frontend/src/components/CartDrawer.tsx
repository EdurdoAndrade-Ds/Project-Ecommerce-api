import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ShoppingCart, Trash2 } from 'lucide-react';
import { useCart, type CartItem } from '../context/CartContext';
import { useUI } from '../context/UIContext';
import { formatPrice, plural } from '../lib/format';
import { productsApi } from '../services';
import { Button } from './ui/Button';
import { Drawer } from './ui/Drawer';
import { QuantityStepper } from './ui/QuantityStepper';
import { Skeleton } from './ui/Skeleton';

export const itemProblem = (i: CartItem) =>
  i.estoque <= 0 ? 'Produto esgotado. Remova para continuar.' : i.quantidade > i.estoque ? `Só há ${i.estoque} em estoque.` : null;

export function CartLine({ item, compact = false }: { item: CartItem; compact?: boolean }) {
  const { setQuantity, remove } = useCart();
  const problem = itemProblem(item);
  const discounted = item.preco < item.precoOriginal;
  return (
    <li className="flex flex-col gap-3 py-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-medium text-ink">{item.nome}</p>
          <p className="price mt-1 text-sm text-ink-muted">
            {formatPrice(item.preco)} cada
            {discounted && <span className="ml-2 text-ink-subtle line-through">{formatPrice(item.precoOriginal)}</span>}
          </p>
        </div>
        <p className="price shrink-0 font-semibold">{formatPrice(item.preco * item.quantidade)}</p>
      </div>
      {!compact && (
        <div className="flex items-center justify-between">
          <QuantityStepper
            value={item.quantidade}
            max={item.estoque}
            onChange={(v) => setQuantity(item.produtoId, v)}
            label={`Quantidade de ${item.nome}`}
          />
          <Button variant="ghost" size="sm" onClick={() => remove(item.produtoId)} leftIcon={<Trash2 size={18} />} aria-label={`Remover ${item.nome}`}>
            Remover
          </Button>
        </div>
      )}
      {problem && (
        <p className="flex items-start gap-1.5 text-sm text-danger-text">
          <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          {problem}
        </p>
      )}
    </li>
  );
}

export function CartDrawer() {
  const { items, count, subtotal, syncWithProducts } = useCart();
  const { cartOpen, closeCart } = useUI();
  const navigate = useNavigate();
  const [syncing, setSyncing] = useState(false);
  const hasProblem = items.some((i) => itemProblem(i));

  // Ao abrir, confere preço e estoque atuais na API (falha silenciosa: os dados salvos continuam valendo).
  useEffect(() => {
    if (!cartOpen || items.length === 0) return;
    let active = true;
    setSyncing(true);
    productsApi
      .list()
      .then((p) => active && syncWithProducts(p))
      .catch(() => undefined)
      .finally(() => active && setSyncing(false));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartOpen]);

  return (
    <Drawer
      open={cartOpen}
      onClose={closeCart}
      title="Carrinho de compras"
      footer={
        items.length > 0 ? (
          <div className="space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="text-ink-muted">
                Subtotal <span className="text-sm">({plural(count, 'item', 'itens')})</span>
              </span>
              {syncing ? (
                <Skeleton className="h-7 w-28" />
              ) : (
                <span className="price text-xl font-semibold" aria-live="polite">
                  {formatPrice(subtotal)}
                </span>
              )}
            </div>
            <p className="text-sm text-ink-muted">O total final é confirmado ao criar o pedido.</p>
            <Button
              fullWidth
              disabled={hasProblem}
              onClick={() => {
                closeCart();
                navigate('/checkout');
              }}
            >
              Finalizar Compra
            </Button>
            <Button fullWidth variant="secondary" onClick={closeCart}>
              Continuar comprando
            </Button>
          </div>
        ) : undefined
      }
    >
      {items.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-pill bg-slate-100 text-ink-subtle">
            <ShoppingCart size={28} aria-hidden="true" />
          </span>
          <p className="mt-4 text-lg font-semibold">Seu carrinho está vazio.</p>
          <p className="mt-1 text-ink-muted">Adicione produtos do catálogo.</p>
          <Button className="mt-6" onClick={closeCart}>
            Ver produtos
          </Button>
        </div>
      ) : (
        <ul className="divide-y divide-line px-6" aria-label="Itens do carrinho">
          {items.map((i) => (
            <CartLine key={i.produtoId} item={i} />
          ))}
        </ul>
      )}
    </Drawer>
  );
}

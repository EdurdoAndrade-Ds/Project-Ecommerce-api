import { useEffect, useState } from 'react';
import { AlertCircle, Check, Plus } from 'lucide-react';
import { effectivePrice, hasDiscount, stockState } from '../lib/domain';
import { formatPrice } from '../lib/format';
import type { Product } from '../types/api';
import { Button } from './ui/Button';
import { Skeleton } from './ui/Skeleton';
import { StatusPill, StockPill } from './ui/StatusPill';

export interface ProductCardProps {
  product: Product;
  quantityInCart: number;
  onAdd: (product: Product) => void;
  /** Mensagem de erro inline no card (ex.: falha ao adicionar). */
  errorMessage?: string;
  loading?: boolean;
  forceState?: 'hover' | 'focus';
}

export function ProductCard({ product, quantityInCart, onAdd, errorMessage, loading, forceState }: ProductCardProps) {
  const state = stockState(product.estoque);
  const discount = hasDiscount(product);
  const price = effectivePrice(product);
  const reachedMax = state !== 'out' && quantityInCart >= (product.estoque ?? 0);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!justAdded) return;
    const t = setTimeout(() => setJustAdded(false), 1600);
    return () => clearTimeout(t);
  }, [justAdded]);

  const label =
    state === 'out' ? 'Esgotado' : reachedMax ? 'Máximo no carrinho' : justAdded ? 'Adicionado' : 'Adicionar';

  return (
    <article
      className={`card group flex h-full flex-col p-6 transition-[box-shadow,border-color] duration-150 hover:border-line-strong hover:shadow-raised ${
        forceState === 'hover' ? 'border-line-strong shadow-raised' : ''
      } ${forceState === 'focus' ? 'outline outline-2 outline-offset-2 outline-primary' : ''} ${
        errorMessage ? 'border-danger/50' : ''
      }`}
      aria-labelledby={`produto-${product.id}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <StockPill state={state} estoque={product.estoque} />
        {discount && <StatusPill tone="info">−{Math.round(product.discountPercentage ?? 0)}%</StatusPill>}
      </div>

      <h3 id={`produto-${product.id}`} className="mt-4 text-[17px] font-semibold leading-snug text-ink">
        {product.nome}
      </h3>
      {product.descricao && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-muted">{product.descricao}</p>}

      <div className="mt-auto pt-6">
        <div className="price flex flex-col">
          {discount && (
            <span className="text-sm text-ink-subtle line-through">
              <span className="sr-only">Preço anterior: </span>
              {formatPrice(product.preco)}
            </span>
          )}
          <span className={`text-2xl font-semibold tracking-tight ${state === 'out' ? 'text-ink-subtle' : 'text-ink'}`}>
            {discount && <span className="sr-only">Preço atual: </span>}
            {formatPrice(price)}
          </span>
        </div>

        {quantityInCart > 0 && state !== 'out' && (
          <p className="mt-2 text-sm text-ink-muted">
            <span className="price">{quantityInCart}</span> no carrinho
          </p>
        )}

        {errorMessage && (
          <p className="mt-2 flex items-start gap-1.5 text-sm text-danger-text" role="alert">
            <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            {errorMessage}
          </p>
        )}

        <Button
          className="mt-4"
          fullWidth
          variant={justAdded ? 'secondary' : 'primary'}
          disabled={state === 'out' || reachedMax}
          loading={loading}
          loadingText="Adicionando…"
          error={!!errorMessage}
          forceState={forceState}
          leftIcon={justAdded ? <Check size={18} className="text-success" /> : state === 'out' || reachedMax ? null : <Plus size={18} />}
          onClick={() => {
            onAdd(product);
            setJustAdded(true);
          }}
          aria-label={state === 'out' || reachedMax ? undefined : `Adicionar ${product.nome} ao carrinho`}
        >
          {label}
        </Button>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="card flex h-full flex-col p-6" aria-hidden="true">
      <Skeleton className="h-7 w-24 rounded-pill" />
      <Skeleton className="mt-4 h-5 w-3/4" />
      <Skeleton className="mt-3 h-4 w-full" />
      <Skeleton className="mt-2 h-4 w-2/3" />
      <Skeleton className="mt-8 h-7 w-32" />
      <Skeleton className="mt-4 h-12 w-full" />
    </div>
  );
}

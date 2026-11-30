import type { StockState, OrderStatus } from '../../lib/domain';
import type { ReactNode } from 'react';
import { Skeleton } from './Skeleton';
import { Spinner } from './Spinner';

export type PillTone = 'success' | 'warning' | 'danger' | 'neutral' | 'info';

const tones: Record<PillTone, { box: string; dot: string }> = {
  success: { box: 'bg-success-soft text-success-text border-success/30', dot: 'bg-success' },
  warning: { box: 'bg-warning-soft text-warning-text border-warning/30', dot: 'bg-warning' },
  danger: { box: 'bg-danger-soft text-danger-text border-danger/30', dot: 'bg-danger' },
  info: { box: 'bg-primary-soft text-primary-hover border-primary/30', dot: 'bg-primary' },
  neutral: { box: 'bg-slate-100 text-ink-muted border-line-strong', dot: 'bg-ink-subtle' },
};

export interface StatusPillProps {
  tone: PillTone;
  children: ReactNode;
  loading?: boolean;
  className?: string;
}

/** Pílula de status. A cor nunca é o único sinal: sempre há texto. */
export function StatusPill({ tone, children, loading, className = '' }: StatusPillProps) {
  const t = tones[tone];
  return (
    <span
      className={`inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-pill border px-3 text-[13px] font-medium ${t.box} ${className}`}
    >
      {loading ? <Spinner className="h-3 w-3" /> : <span className={`h-2 w-2 rounded-pill ${t.dot}`} aria-hidden="true" />}
      {children}
    </span>
  );
}

export function StatusPillSkeleton() {
  return <Skeleton className="h-7 w-24 rounded-pill" />;
}

/* Mapeamentos de domínio */

export function StockPill({ state, estoque }: { state: StockState; estoque?: number | null }) {
  if (state === 'out') return <StatusPill tone="danger">Esgotado</StatusPill>;
  if (state === 'low')
    return <StatusPill tone="warning">{estoque === 1 ? 'Última unidade' : `Últimas ${estoque ?? ''} unidades`}</StatusPill>;
  return <StatusPill tone="success">Disponível</StatusPill>;
}

export function OrderStatusPill({ status }: { status: OrderStatus }) {
  if (status === 'paid') return <StatusPill tone="success">Pago</StatusPill>;
  if (status === 'cancelled') return <StatusPill tone="danger">Cancelado</StatusPill>;
  return <StatusPill tone="warning">Aguardando pagamento</StatusPill>;
}

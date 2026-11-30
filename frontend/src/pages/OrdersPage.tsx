import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { CancelOrderModal } from '../components/CancelOrderModal';
import { LoginRequired } from '../components/SessionAlerts';
import { AlertBanner } from '../components/ui/AlertBanner';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { OrderStatusPill } from '../components/ui/StatusPill';
import { useOrders } from '../hooks/useOrders';
import { orderItemCount, orderStatus } from '../lib/domain';
import { formatDateTime, formatPrice, plural } from '../lib/format';
import type { Order } from '../types/api';

export function OrderRowSkeleton() {
  return (
    <div className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center" aria-hidden="true">
      <div className="flex-1 space-y-2">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-4 w-64" />
      </div>
      <Skeleton className="h-7 w-28 rounded-pill" />
      <Skeleton className="h-6 w-24" />
      <Skeleton className="h-11 w-32" />
    </div>
  );
}

export function OrdersPage() {
  const { orders, cancelledIds, payments, state, reload, markCancelled } = useOrders();
  const [toCancel, setToCancel] = useState<Order | null>(null);
  const [cancelledMsg, setCancelledMsg] = useState<string | null>(null);

  return (
    <div className="page-container py-8 lg:py-12">
      <h1 className="text-[28px] font-semibold tracking-tight sm:text-[32px]">Meus pedidos</h1>
      <p className="mt-1 text-ink-muted">Acompanhe, pague ou cancele seus pedidos.</p>

      <div className="mt-8 space-y-4">
        {cancelledMsg && <AlertBanner tone="success" title={cancelledMsg} onDismiss={() => setCancelledMsg(null)} />}

        {state === 'auth' && <LoginRequired message="Entre para ver seus pedidos." />}

        {state === 'loading' && (
          <div className="space-y-4" aria-busy="true" aria-label="Carregando pedidos">
            <OrderRowSkeleton />
            <OrderRowSkeleton />
            <OrderRowSkeleton />
          </div>
        )}

        {state === 'error' && (
          <AlertBanner
            tone="error"
            title="Não foi possível carregar seus pedidos."
            actions={
              <Button size="sm" variant="secondary" onClick={reload}>
                Tentar novamente
              </Button>
            }
          />
        )}

        {state === 'ready' && orders.length === 0 && (
          <div className="card flex flex-col items-center px-6 py-16 text-center">
            <Package size={28} className="text-ink-subtle" aria-hidden="true" />
            <p className="mt-4 text-lg font-semibold">Você ainda não tem pedidos.</p>
            <Link to="/" className="btn btn-primary btn-md mt-6">
              Ver produtos
            </Link>
          </div>
        )}

        {state === 'ready' && orders.length > 0 && (
          <ul className="space-y-4" aria-label="Lista de pedidos">
            {orders.map((o) => {
              const status = orderStatus(o, cancelledIds, payments);
              const names = o.itens.map((i) => i.nomeProduto);
              const payment = payments[o.id];
              return (
                <li key={o.id} className="card flex flex-col gap-4 p-6 md:flex-row md:items-center">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-lg font-semibold">Pedido #{o.id}</h2>
                      <OrderStatusPill status={status} />
                    </div>
                    <p className="mt-1 truncate text-sm text-ink-muted">
                      {plural(orderItemCount(o), 'item', 'itens')} · {names.slice(0, 2).join(', ')}
                      {names.length > 2 ? ` e mais ${names.length - 2}` : ''}
                    </p>
                    {payment && status === 'paid' && (
                      <p className="mt-1 text-sm text-ink-muted">Pago em {formatDateTime(payment.dataPagamento)}</p>
                    )}
                  </div>
                  <p className="price text-xl font-semibold md:w-36 md:text-right">{formatPrice(o.total)}</p>
                  <div className="flex flex-wrap gap-2 md:w-auto md:justify-end">
                    <Link to={`/pedidos/${o.id}`} className="btn btn-secondary btn-sm" aria-label={`Ver detalhes do pedido ${o.id}`}>
                      Detalhes
                    </Link>
                    {status === 'pending' && (
                      <>
                        <Link to={`/checkout?pedido=${o.id}`} className="btn btn-primary btn-sm" aria-label={`Pagar pedido ${o.id}`}>
                          Pagar
                        </Link>
                        <Button variant="ghost" size="sm" className="text-danger-text" onClick={() => setToCancel(o)} aria-label={`Cancelar pedido ${o.id}`}>
                          Cancelar
                        </Button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <CancelOrderModal
        order={toCancel}
        onClose={() => setToCancel(null)}
        onCancelled={(o) => {
          markCancelled(o.id);
          setCancelledMsg(`Pedido #${o.id} cancelado.`);
        }}
      />
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { CancelOrderModal } from '../components/CancelOrderModal';
import { LoginRequired } from '../components/SessionAlerts';
import { AlertBanner } from '../components/ui/AlertBanner';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { OrderStatusPill, StatusPillSkeleton } from '../components/ui/StatusPill';
import { useAuth } from '../context/AuthContext';
import { isAuthError } from '../lib/api';
import { orderStatus, type OrderStatus } from '../lib/domain';
import { formatDateTime, formatPrice } from '../lib/format';
import { getPayments } from '../lib/payments';
import { ordersApi } from '../services';
import type { Order, Payment } from '../types/api';

type LoadState = 'loading' | 'ready' | 'error' | 'auth';

export function OrderItemsTable({ order }: { order: Order }) {
  return (
    <table className="w-full text-left text-[15px]">
      <caption className="sr-only">Itens do pedido {order.id}</caption>
      <thead>
        <tr className="border-b border-line text-sm text-ink-muted">
          <th scope="col" className="py-3 font-medium">Produto</th>
          <th scope="col" className="py-3 text-right font-medium">Qtd.</th>
          <th scope="col" className="hidden py-3 text-right font-medium sm:table-cell">Preço unit.</th>
          <th scope="col" className="py-3 text-right font-medium">Total</th>
        </tr>
      </thead>
      <tbody className="price divide-y divide-line">
        {order.itens.map((i) => (
          <tr key={i.produtoId}>
            <td className="py-3 pr-4">{i.nomeProduto}</td>
            <td className="py-3 text-right">{i.quantidade}</td>
            <td className="hidden py-3 text-right sm:table-cell">
              {i.discountPrice < i.precoUnitario && (
                <span className="mr-2 text-sm text-ink-subtle line-through">{formatPrice(i.precoUnitario)}</span>
              )}
              {formatPrice(i.discountPrice)}
            </td>
            <td className="py-3 text-right font-medium">{formatPrice(i.precoPago)}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr className="border-t border-line-strong">
          <th scope="row" colSpan={2} className="pt-4 text-base font-semibold sm:hidden">Total</th>
          <th scope="row" colSpan={3} className="hidden pt-4 text-base font-semibold sm:table-cell">Total</th>
          <td className="price pt-4 text-right text-xl font-semibold">{formatPrice(order.total)}</td>
        </tr>
      </tfoot>
    </table>
  );
}

export function OrderDetailPage() {
  const { id } = useParams();
  const orderId = Number(id);
  const { user, isAuthenticated } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [status, setStatus] = useState<OrderStatus>('pending');
  const [payment, setPayment] = useState<Payment | undefined>();
  const [state, setState] = useState<LoadState>('loading');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [justCancelled, setJustCancelled] = useState(false);

  const load = useCallback(async () => {
    if (!isAuthenticated) return setState('auth');
    setState('loading');
    try {
      const [o, cancelled] = await Promise.all([ordersApi.get(orderId), ordersApi.cancelled()]);
      const payments = getPayments(user?.id);
      setOrder(o);
      setPayment(payments[o.id]);
      setStatus(orderStatus(o, new Set(cancelled.map((c) => c.id)), payments));
      setState('ready');
    } catch (e) {
      setState(isAuthError(e) ? 'auth' : 'error');
    }
  }, [orderId, isAuthenticated, user?.id]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="page-container py-8 lg:py-12">
      <Link to="/pedidos" className="inline-flex min-h-11 items-center gap-2 rounded-control text-[15px] font-medium text-ink-muted hover:text-ink">
        <ArrowLeft size={18} aria-hidden="true" /> Meus pedidos
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="text-[28px] font-semibold tracking-tight sm:text-[32px]">Pedido #{Number.isFinite(orderId) ? orderId : ''}</h1>
        {state === 'loading' && <StatusPillSkeleton />}
        {state === 'ready' && <OrderStatusPill status={status} />}
      </div>

      <div className="mt-8 max-w-3xl space-y-4">
        {justCancelled && <AlertBanner tone="success" title={`Pedido #${orderId} cancelado.`} />}
        {state === 'auth' && <LoginRequired message="Entre para ver este pedido." />}
        {state === 'error' && (
          <AlertBanner
            tone="error"
            title="Não encontramos este pedido."
            actions={
              <Button size="sm" variant="secondary" onClick={load}>
                Tentar novamente
              </Button>
            }
          >
            Confira o número ou volte para Meus pedidos.
          </AlertBanner>
        )}
        {state === 'loading' && (
          <div className="card space-y-3 p-6" aria-busy="true">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        )}
        {state === 'ready' && order && (
          <>
            {status === 'paid' && payment && (
              <AlertBanner tone="success" title={`Pago em ${formatDateTime(payment.dataPagamento)}.`}>
                Pagamento #{payment.id} · <span className="price">{formatPrice(payment.valor)}</span>
              </AlertBanner>
            )}
            {status === 'pending' && (
              <AlertBanner tone="warning" title="Este pedido aguarda pagamento." />
            )}
            <div className="card p-6">
              <OrderItemsTable order={order} />
            </div>
            {status === 'pending' && (
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button variant="secondary" className="text-danger-text" onClick={() => setCancelOpen(true)}>
                  Cancelar pedido
                </Button>
                <Link to={`/checkout?pedido=${order.id}`} className="btn btn-primary btn-md">
                  Pagar {formatPrice(order.total)}
                </Link>
              </div>
            )}
          </>
        )}
      </div>

      <CancelOrderModal
        order={cancelOpen ? order : null}
        onClose={() => setCancelOpen(false)}
        onCancelled={() => {
          setStatus('cancelled');
          setJustCancelled(true);
        }}
      />
    </div>
  );
}

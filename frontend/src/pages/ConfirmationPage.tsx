import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { LoginRequired } from '../components/SessionAlerts';
import { Skeleton } from '../components/ui/Skeleton';
import { StatusPill } from '../components/ui/StatusPill';
import { useAuth } from '../context/AuthContext';
import { formatDateTime, formatPrice } from '../lib/format';
import { getPayments } from '../lib/payments';
import { ordersApi } from '../services';
import type { Order } from '../types/api';
import { OrderItemsTable } from './OrderDetailPage';

export function ConfirmationPage() {
  const { id } = useParams();
  const orderId = Number(id);
  const { user, isAuthenticated } = useAuth();
  const payment = getPayments(user?.id)[orderId];
  const [order, setOrder] = useState<Order | null>(null);
  const [failed, setFailed] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
    if (!isAuthenticated) return;
    ordersApi.get(orderId).then(setOrder).catch(() => setFailed(true));
  }, [orderId, isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="page-container py-12">
        <LoginRequired message="Entre para ver a confirmação do pedido." />
      </div>
    );
  }
  // Sem pagamento registrado: mostra o detalhe normal do pedido.
  if (!payment) return <Navigate to={`/pedidos/${orderId}`} replace />;

  return (
    <div className="page-container py-12">
      <div className="mx-auto max-w-2xl">
        <div className="card p-8 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-pill bg-success-soft">
            <CheckCircle2 size={36} className="text-success" aria-hidden="true" />
          </span>
          <h1 ref={headingRef} tabIndex={-1} className="mt-4 text-[28px] font-semibold tracking-tight outline-none">
            Pagamento confirmado
          </h1>
          <p className="mt-2 text-ink-muted">
            Pedido #{orderId} pago em {formatDateTime(payment.dataPagamento)}.
          </p>
          <div className="mt-4 flex justify-center">
            <StatusPill tone="success">Pago</StatusPill>
          </div>
          <dl className="price mx-auto mt-6 grid max-w-sm grid-cols-2 gap-y-2 rounded-control bg-canvas p-4 text-left text-[15px]">
            <dt className="text-ink-muted">Pagamento</dt>
            <dd className="text-right">#{payment.id}</dd>
            <dt className="text-ink-muted">Valor pago</dt>
            <dd className="text-right font-semibold">{formatPrice(payment.valor)}</dd>
          </dl>
        </div>

        <div className="card mt-6 p-6">
          <h2 className="text-lg font-semibold">Itens</h2>
          {order ? (
            <div className="mt-2">
              <OrderItemsTable order={order} />
            </div>
          ) : failed ? (
            <p className="mt-2 text-ink-muted">Os itens aparecem em Meus pedidos.</p>
          ) : (
            <div className="mt-4 space-y-3" aria-busy="true">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link to="/pedidos" className="btn btn-primary btn-md">
            Ver meus pedidos
          </Link>
          <Link to="/" className="btn btn-secondary btn-md">
            Continuar comprando
          </Link>
        </div>
      </div>
    </div>
  );
}

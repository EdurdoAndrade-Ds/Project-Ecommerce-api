import { useState } from 'react';
import { isAuthError } from '../lib/api';
import { formatPrice } from '../lib/format';
import { ordersApi } from '../services';
import type { Order } from '../types/api';
import { SessionExpiredAlert } from './SessionAlerts';
import { AlertBanner } from './ui/AlertBanner';
import { Button } from './ui/Button';
import { Modal } from './ui/Modal';

interface Props {
  order: Order | null;
  onClose: () => void;
  onCancelled: (order: Order) => void;
}

/** Confirmação antes de cancelar (ação irreversível). */
export function CancelOrderModal({ order, onClose, onCancelled }: Props) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<'auth' | 'generic' | null>(null);

  const close = () => {
    if (submitting) return;
    setError(null);
    onClose();
  };

  const confirm = async () => {
    if (!order) return;
    setSubmitting(true);
    setError(null);
    try {
      await ordersApi.cancel(order.id);
      onCancelled(order);
      onClose();
    } catch (e) {
      setError(isAuthError(e) ? 'auth' : 'generic');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={!!order}
      onClose={close}
      role="alertdialog"
      size="sm"
      title={`Cancelar pedido #${order?.id ?? ''}?`}
      description="Esta ação não pode ser desfeita."
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={submitting} data-autofocus>
            Manter pedido
          </Button>
          <Button variant="danger" onClick={confirm} loading={submitting} loadingText="Cancelando…">
            Cancelar pedido
          </Button>
        </>
      }
    >
      {order && (
        <dl className="price grid grid-cols-2 gap-y-2 rounded-control bg-canvas p-4 text-[15px]">
          <dt className="text-ink-muted">Itens</dt>
          <dd className="text-right">{order.itens.reduce((s, i) => s + i.quantidade, 0)}</dd>
          <dt className="text-ink-muted">Total</dt>
          <dd className="text-right font-semibold">{formatPrice(order.total)}</dd>
        </dl>
      )}
      {error === 'auth' && (
        <div className="mt-4">
          <SessionExpiredAlert context="O pedido não foi cancelado." />
        </div>
      )}
      {error === 'generic' && (
        <AlertBanner className="mt-4" tone="error" title="Não foi possível cancelar o pedido.">
          Tente novamente em instantes.
        </AlertBanner>
      )}
    </Modal>
  );
}

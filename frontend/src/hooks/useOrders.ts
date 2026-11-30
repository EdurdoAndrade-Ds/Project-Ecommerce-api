import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { isAuthError } from '../lib/api';
import { getPayments } from '../lib/payments';
import { ordersApi } from '../services';
import type { Order, Payment } from '../types/api';

type LoadState = 'loading' | 'ready' | 'error' | 'auth';

/** Lista de pedidos + ids cancelados (/historico) + pagamentos registrados neste navegador. */
export function useOrders() {
  const { user, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [cancelledIds, setCancelledIds] = useState<Set<number>>(new Set());
  const [payments, setPayments] = useState<Record<number, Payment>>({});
  const [state, setState] = useState<LoadState>('loading');

  const load = useCallback(async () => {
    if (!isAuthenticated) {
      setState('auth');
      return;
    }
    setState('loading');
    try {
      const [all, cancelled] = await Promise.all([ordersApi.list(), ordersApi.cancelled()]);
      setOrders([...all].sort((a, b) => b.id - a.id));
      setCancelledIds(new Set(cancelled.map((o) => o.id)));
      setPayments(getPayments(user?.id));
      setState('ready');
    } catch (e) {
      setState(isAuthError(e) ? 'auth' : 'error');
    }
  }, [isAuthenticated, user?.id]);

  useEffect(() => {
    void load();
  }, [load]);

  const markCancelled = (id: number) => setCancelledIds((s) => new Set(s).add(id));

  return { orders, cancelledIds, payments, state, reload: load, markCancelled };
}

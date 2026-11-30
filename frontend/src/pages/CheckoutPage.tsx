import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Lock, ShoppingCart } from 'lucide-react';
import { CartLine } from '../components/CartDrawer';
import { SessionExpiredAlert } from '../components/SessionAlerts';
import { AlertBanner } from '../components/ui/AlertBanner';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { Stepper } from '../components/ui/Stepper';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useUI } from '../context/UIContext';
import { isAuthError, isNetworkError } from '../lib/api';
import { itemProblem } from '../lib/domain';
import { formatPrice, plural } from '../lib/format';
import { getPayments, savePayment } from '../lib/payments';
import { readJSON, STORAGE_KEYS, writeJSON } from '../lib/storage';
import { ordersApi, paymentsApi } from '../services';
import type { Order } from '../types/api';

/** Pedido criado e ainda não pago — persistido para sobreviver a login/recarga. */
interface PendingCheckout {
  order: Order;
  /** Assinatura do carrinho que gerou o pedido (null = pedido aberto a partir de "Meus pedidos"). */
  cartSignature: string | null;
}

type ActionError = 'auth' | 'network' | 'generic' | null;

const STEPS = [{ label: 'Pedido' }, { label: 'Pagamento' }];

export function CheckoutPage() {
  const { isAuthenticated, user, status } = useAuth();
  const cart = useCart();
  const { openAuth, openCart } = useUI();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const pedidoParam = Number(params.get('pedido')) || null;

  const [pending, setPending] = useState<PendingCheckout | null>(() => readJSON<PendingCheckout | null>(STORAGE_KEYS.checkout, null));
  const [creating, setCreating] = useState(false);
  const [paying, setPaying] = useState(false);
  const [loadingOrder, setLoadingOrder] = useState(false);
  const [orderError, setOrderError] = useState<ActionError>(null);
  const [payError, setPayError] = useState<ActionError>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const askedLogin = useRef(false);

  const savePending = (p: PendingCheckout | null) => {
    writeJSON(STORAGE_KEYS.checkout, p);
    setPending(p);
  };

  // Pedido pendente que não corresponde mais ao carrinho (usuário alterou itens) volta para o passo 1.
  const activePending = useMemo(() => {
    if (!pending) return null;
    if (pending.cartSignature !== null && pending.cartSignature !== cart.signature) return null;
    if (user && pending.order.clienteId !== user.id) return null;
    return pending;
  }, [pending, cart.signature, user]);

  // "Pagar" vindo de Meus pedidos: carrega o pedido real da API.
  useEffect(() => {
    if (!pedidoParam || !isAuthenticated) return;
    if (pending?.order.id === pedidoParam) return;
    if (getPayments(user?.id)[pedidoParam]) {
      navigate(`/pedidos/${pedidoParam}`, { replace: true });
      return;
    }
    setLoadingOrder(true);
    ordersApi
      .get(pedidoParam)
      .then((order) => savePending({ order, cartSignature: null }))
      .catch((e) => setOrderError(isAuthError(e) ? 'auth' : 'generic'))
      .finally(() => setLoadingOrder(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pedidoParam, isAuthenticated]);

  const step = activePending ? 2 : 1;
  const hasCartProblem = cart.items.some((i) => itemProblem(i));

  // Deslogado com itens: abre o modal de acesso uma vez, sem sair do checkout.
  useEffect(() => {
    if (!isAuthenticated && cart.items.length > 0 && !askedLogin.current) {
      askedLogin.current = true;
      openAuth({ reason: status === 'expired' ? 'expired' : 'checkout' });
    }
  }, [isAuthenticated, cart.items.length, openAuth, status]);

  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  // Depois de entrar novamente, o aviso de sessão expirada sai e o botão volta a "Pagar".
  useEffect(() => {
    if (!isAuthenticated) return;
    setOrderError((e) => (e === 'auth' ? null : e));
    setPayError((e) => (e === 'auth' ? null : e));
  }, [isAuthenticated]);

  const createOrder = async () => {
    setOrderError(null);
    setCreating(true);
    try {
      const order = await ordersApi.create({
        itens: cart.items.map((i) => ({ produtoId: i.produtoId, quantidade: i.quantidade })),
      });
      savePending({ order, cartSignature: cart.signature });
      setPayError(null);
    } catch (e) {
      setOrderError(isAuthError(e) ? 'auth' : isNetworkError(e) ? 'network' : 'generic');
    } finally {
      setCreating(false);
    }
  };

  const pay = async () => {
    if (!activePending) return;
    const { order, cartSignature } = activePending;
    setPayError(null);
    setPaying(true);
    try {
      // A API exige que o valor seja exatamente o total do pedido.
      const payment = await paymentsApi.pay({ pedidoId: order.id, price: order.total });
      savePayment(payment);
      if (cartSignature !== null) cart.clear();
      savePending(null);
      navigate(`/pedidos/${order.id}/confirmacao`, { replace: true });
    } catch (e) {
      setPayError(isAuthError(e) ? 'auth' : isNetworkError(e) ? 'network' : 'generic');
    } finally {
      setPaying(false);
    }
  };

  const leavePendingOrder = () => {
    savePending(null);
    if (pedidoParam) setParams({}, { replace: true });
  };

  // ---------- Estados de página ----------
  const emptyCart = !activePending && !pedidoParam && cart.items.length === 0;

  if (emptyCart) {
    return (
      <div className="page-container py-12">
        <div className="card mx-auto flex max-w-xl flex-col items-center px-6 py-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-pill bg-slate-100 text-ink-subtle">
            <ShoppingCart size={28} aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-xl font-semibold">Seu carrinho está vazio.</h1>
          <p className="mt-1 text-ink-muted">Adicione produtos para finalizar a compra.</p>
          <Link to="/" className="btn btn-primary btn-md mt-6">
            Ver produtos
          </Link>
        </div>
      </div>
    );
  }

  const summaryItems = activePending
    ? activePending.order.itens.map((i) => ({ key: i.produtoId, nome: i.nomeProduto, qtd: i.quantidade, total: i.precoPago }))
    : cart.items.map((i) => ({ key: i.produtoId, nome: i.nome, qtd: i.quantidade, total: i.preco * i.quantidade }));

  return (
    <div className="page-container py-8 lg:py-12">
      <Link to="/" className="inline-flex min-h-11 items-center gap-2 rounded-control text-[15px] font-medium text-ink-muted hover:text-ink">
        <ArrowLeft size={18} aria-hidden="true" /> Continuar comprando
      </Link>

      <div className="mt-4 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <h1 ref={headingRef} tabIndex={-1} className="text-[28px] font-semibold tracking-tight outline-none sm:text-[32px]">
          Finalizar compra
        </h1>
        <Stepper steps={STEPS} current={step} />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="space-y-6 lg:col-span-8" aria-label={`Etapa ${step} de 2: ${STEPS[step - 1].label}`}>
          {step === 1 && (
            <>
              <div className="card p-6">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-lg font-semibold">1. Revise seu pedido</h2>
                  <Button variant="ghost" size="sm" onClick={openCart}>
                    Editar carrinho
                  </Button>
                </div>
                {loadingOrder ? (
                  <div className="mt-4 space-y-3" aria-busy="true">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                ) : (
                  <ul className="mt-2 divide-y divide-line" aria-label="Itens do pedido">
                    {cart.items.map((i) => (
                      <CartLine key={i.produtoId} item={i} compact />
                    ))}
                  </ul>
                )}
              </div>

              {!isAuthenticated ? (
                orderError === 'auth' || status === 'expired' ? (
                  <SessionExpiredAlert />
                ) : (
                  <AlertBanner
                    tone="info"
                    title="Entre para finalizar a compra."
                    actions={
                      <>
                        <Button size="sm" onClick={() => openAuth({ reason: 'checkout' })}>Entrar</Button>
                        <Button size="sm" variant="secondary" onClick={() => openAuth({ tab: 'register', reason: 'checkout' })}>
                          Criar conta
                        </Button>
                      </>
                    }
                  >
                    Seus itens continuam salvos.
                  </AlertBanner>
                )
              ) : (
                <>
                  {orderError === 'auth' && <SessionExpiredAlert />}
                  {orderError === 'network' && (
                    <AlertBanner tone="error" title="Sem conexão com a loja.">
                      Verifique sua internet e tente novamente. Seus itens continuam salvos.
                    </AlertBanner>
                  )}
                  {orderError === 'generic' && (
                    <AlertBanner tone="error" title="Não foi possível criar o pedido.">
                      Confira os itens e tente novamente. Seus itens continuam salvos.
                    </AlertBanner>
                  )}
                  {hasCartProblem && (
                    <AlertBanner tone="warning" title="Ajuste o carrinho para continuar.">
                      Há itens sem estoque suficiente.
                    </AlertBanner>
                  )}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
                    <Button
                      onClick={createOrder}
                      loading={creating}
                      loadingText="Criando pedido…"
                      disabled={hasCartProblem || cart.items.length === 0}
                      error={orderError === 'generic'}
                    >
                      {orderError && orderError !== 'auth' ? 'Tentar novamente' : 'Confirmar pedido'}
                    </Button>
                  </div>
                </>
              )}
            </>
          )}

          {step === 2 && activePending && (
            <>
              <AlertBanner tone="success" title={`Pedido #${activePending.order.id} criado.`}>
                Falta só o pagamento. O pedido fica salvo em Meus pedidos.
              </AlertBanner>

              <div className="card p-6">
                <h2 className="text-lg font-semibold">2. Pagamento</h2>
                <p className="mt-1 text-ink-muted">Confirme o pagamento do valor total do pedido.</p>

                <dl className="mt-6 flex items-baseline justify-between rounded-control bg-canvas p-4">
                  <dt className="text-ink-muted">Valor a pagar</dt>
                  <dd className="price text-2xl font-semibold">{formatPrice(activePending.order.total)}</dd>
                </dl>

                <div className="mt-6 space-y-4" aria-live="polite">
                  {paying && (
                    <AlertBanner tone="info" loading title="Processando pagamento…">
                      Não feche esta página.
                    </AlertBanner>
                  )}
                  {payError === 'auth' && (
                    <SessionExpiredAlert context={`Seus itens e o pedido #${activePending.order.id} continuam salvos.`} />
                  )}
                  {payError === 'network' && (
                    <AlertBanner tone="error" title="Sem conexão com a loja.">
                      O pagamento não foi enviado. Verifique sua internet e tente novamente.
                    </AlertBanner>
                  )}
                  {payError === 'generic' && (
                    <AlertBanner tone="error" title="O pagamento não foi concluído.">
                      Seu pedido #{activePending.order.id} continua salvo. Tente novamente.
                    </AlertBanner>
                  )}
                </div>

                {!isAuthenticated && payError !== 'auth' && (
                  <div className="mt-6">
                    <SessionExpiredAlert context={`Seus itens e o pedido #${activePending.order.id} continuam salvos.`} />
                  </div>
                )}

                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                  {activePending.cartSignature === null ? (
                    <Button variant="ghost" onClick={leavePendingOrder}>
                      Voltar ao carrinho
                    </Button>
                  ) : (
                    <span />
                  )}
                  <Button
                    onClick={pay}
                    loading={paying}
                    loadingText="Processando…"
                    disabled={!isAuthenticated}
                    error={payError === 'generic'}
                    leftIcon={<Lock size={18} />}
                  >
                    {payError && payError !== 'auth' ? 'Tentar novamente' : `Pagar ${formatPrice(activePending.order.total)}`}
                  </Button>
                </div>
              </div>
            </>
          )}
        </section>

        {/* Resumo */}
        <aside className="lg:col-span-4" aria-label="Resumo do pedido">
          <div className="card p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-semibold">Resumo</h2>
            {activePending && <p className="mt-1 text-sm text-ink-muted">Pedido #{activePending.order.id}</p>}
            <ul className="mt-4 space-y-3 text-[15px]">
              {summaryItems.map((i) => (
                <li key={i.key} className="flex justify-between gap-4">
                  <span className="min-w-0 text-ink-muted">
                    <span className="price">{i.qtd}×</span> {i.nome}
                  </span>
                  <span className="price shrink-0">{formatPrice(i.total)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
              <span className="font-medium">
                {activePending ? 'Total' : 'Subtotal'}{' '}
                <span className="text-sm font-normal text-ink-muted">
                  ({plural(summaryItems.reduce((s, i) => s + i.qtd, 0), 'item', 'itens')})
                </span>
              </span>
              <span className="price text-xl font-semibold">
                {formatPrice(activePending ? activePending.order.total : cart.subtotal)}
              </span>
            </div>
            <p className="mt-2 text-sm text-ink-muted">
              {activePending ? 'Total confirmado pela loja.' : 'O total é confirmado ao criar o pedido.'}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}


import { useState, type ReactNode } from 'react';
import { Lock, Plus, Search, Trash2 } from 'lucide-react';
import { ProductCard, ProductCardSkeleton } from '../components/ProductCard';
import { AlertBanner, AlertBannerSkeleton } from '../components/ui/AlertBanner';
import { Button, ButtonSkeleton, type ButtonVariant } from '../components/ui/Button';
import { InputField, InputFieldSkeleton } from '../components/ui/InputField';
import { QuantityStepper } from '../components/ui/QuantityStepper';
import { Stepper } from '../components/ui/Stepper';
import { OrderStatusPill, StatusPill, StatusPillSkeleton, StockPill } from '../components/ui/StatusPill';
import { useAuth } from '../context/AuthContext';
import { readJSON, STORAGE_KEYS, writeJSON } from '../lib/storage';
import type { Product } from '../types/api';

/* ---------- Dados de exemplo (apenas para documentação) ---------- */
const demo = (over: Partial<Product>): Product => ({
  id: 9000,
  nome: 'Teclado Mecânico',
  descricao: 'Switches marrons, layout ABNT2, retroiluminado.',
  preco: 399,
  estoque: 20,
  discountPercentage: 0,
  discountedPrice: 399,
  ...over,
});

const COLORS: { group: string; items: { name: string; hex: string; token: string; use: string; dark?: boolean }[] }[] = [
  {
    group: 'Base',
    items: [
      { name: 'Fundo', hex: '#F8FAFC', token: 'canvas', use: 'Fundo da página' },
      { name: 'Superfície', hex: '#FFFFFF', token: 'surface', use: 'Cards, modais, header' },
      { name: 'Borda', hex: '#E2E8F0', token: 'line', use: 'Divisórias e cards' },
      { name: 'Borda forte', hex: '#CBD5E1', token: 'line-strong', use: 'Inputs e botão secundário' },
    ],
  },
  {
    group: 'Texto e ação',
    items: [
      { name: 'Texto', hex: '#0F172A', token: 'ink', use: 'Títulos e texto principal', dark: true },
      { name: 'Texto secundário', hex: '#475569', token: 'ink-muted', use: 'Descrições e apoio', dark: true },
      { name: 'Ação principal', hex: '#2563EB', token: 'primary', use: 'Botão primário, foco, links', dark: true },
      { name: 'Ação (hover)', hex: '#1D4ED8', token: 'primary-hover', use: 'Hover do primário', dark: true },
    ],
  },
  {
    group: 'Semânticas',
    items: [
      { name: 'Sucesso', hex: '#16A34A', token: 'success', use: 'Disponível · Pago', dark: true },
      { name: 'Atenção', hex: '#D97706', token: 'warning', use: 'Últimas unidades · Pendente', dark: true },
      { name: 'Erro', hex: '#DC2626', token: 'danger', use: 'Esgotado · Erro · Cancelado', dark: true },
      { name: 'Sucesso (texto)', hex: '#15803D', token: 'success-text', use: 'Texto sobre fundo claro (AA)', dark: true },
      { name: 'Atenção (texto)', hex: '#B45309', token: 'warning-text', use: 'Texto sobre fundo claro (AA)', dark: true },
      { name: 'Erro (texto)', hex: '#B91C1C', token: 'danger-text', use: 'Mensagens de erro inline', dark: true },
    ],
  },
];

const TYPE_SCALE = [
  { name: 'Display', cls: 'text-[32px] font-semibold tracking-tight', spec: '32 / 40 · Semibold', sample: 'Finalizar compra' },
  { name: 'Título 1', cls: 'text-[28px] font-semibold tracking-tight', spec: '28 / 36 · Semibold', sample: 'Meus pedidos' },
  { name: 'Título 2', cls: 'text-xl font-semibold', spec: '20 / 28 · Semibold', sample: 'Carrinho de compras' },
  { name: 'Título 3', cls: 'text-[17px] font-semibold', spec: '17 / 24 · Semibold', sample: 'Notebook Pro 14' },
  { name: 'Corpo', cls: 'text-[15px]', spec: '15 / 24 · Regular', sample: 'Seus itens continuam salvos.' },
  { name: 'Apoio', cls: 'text-sm text-ink-muted', spec: '14 / 20 · Regular', sample: 'O total é confirmado ao criar o pedido.' },
  { name: 'Preço', cls: 'price text-2xl font-semibold', spec: '24 / 32 · Semibold · tabular-nums', sample: 'R$ 1.008,80' },
];

const STATES = ['Default', 'Hover', 'Focus', 'Loading', 'Disabled', 'Error', 'Skeleton'] as const;

/* ---------- Blocos de layout da página ---------- */
function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-t`} className="scroll-mt-24 border-t border-line pt-12">
      <h2 id={`${id}-t`} className="text-[28px] font-semibold tracking-tight">
        {title}
      </h2>
      {intro && <p className="mt-2 max-w-3xl text-ink-muted">{intro}</p>}
      <div className="mt-8 space-y-12">{children}</div>
    </section>
  );
}

function Block({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="text-xl font-semibold">{title}</h3>
      {note && <p className="mt-1 text-sm text-ink-muted">{note}</p>}
      <div className="mt-4">{children}</div>
    </div>
  );
}

/** Grade "estado × exemplo" — formato pensado para print. */
function StateGrid({ cells, cols = 'lg:grid-cols-7' }: { cells: { state: string; node: ReactNode }[]; cols?: string }) {
  return (
    <div className={`card grid grid-cols-1 gap-x-6 gap-y-8 p-6 sm:grid-cols-3 ${cols}`}>
      {cells.map((c) => (
        <div key={c.state} className="flex min-w-0 flex-col gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">{c.state}</span>
          <div className="flex min-h-12 items-start">{c.node}</div>
        </div>
      ))}
    </div>
  );
}

const NA = ({ why }: { why: string }) => <span className="text-sm text-ink-subtle">— {why}</span>;

function buttonCells(variant: ButtonVariant, label: string) {
  const icon = variant === 'danger' ? <Trash2 size={18} /> : variant === 'primary' ? <Plus size={18} /> : undefined;
  return STATES.map((state) => ({
    state,
    node:
      state === 'Skeleton' ? (
        <ButtonSkeleton className="h-12 w-32" />
      ) : (
        <Button
          variant={variant}
          leftIcon={icon}
          forceState={state === 'Hover' ? 'hover' : state === 'Focus' ? 'focus' : undefined}
          loading={state === 'Loading'}
          loadingText="Enviando…"
          disabled={state === 'Disabled'}
          error={state === 'Error'}
        >
          {label}
        </Button>
      ),
  }));
}

/* ---------- Página ---------- */
export function DesignSystemPage() {
  const { isAuthenticated } = useAuth();
  const [qty, setQty] = useState(2);
  const [toolMsg, setToolMsg] = useState<string | null>(null);

  const expireSession = () => {
    const auth = readJSON<{ token: string } | null>(STORAGE_KEYS.auth, null);
    if (!auth) return setToolMsg('Entre na conta antes de simular.');
    // Altera a assinatura do token: a próxima chamada à API retorna 401 de verdade.
    writeJSON(STORAGE_KEYS.auth, { ...auth, token: `${auth.token}invalido` });
    setToolMsg('Token invalidado. Recarregue a página e tente pagar ou abrir Meus pedidos.');
  };

  return (
    <div className="page-container py-12">
      <header className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">E-Commerce Platform</p>
        <h1 className="mt-2 text-[32px] font-semibold tracking-tight">Design System</h1>
        <p className="mt-2 text-ink-muted">
          Tokens, componentes e estados usados no app. Cada exemplo abaixo é o componente real, com estados forçados para
          documentação.
        </p>
        <nav aria-label="Seções" className="mt-6 flex flex-wrap gap-2">
          {[
            ['tokens', 'Tokens'],
            ['componentes', 'Componentes'],
            ['padroes', 'Padrões de tela'],
            ['ferramentas', 'Ferramentas de teste'],
          ].map(([id, label]) => (
            <a key={id} href={`#${id}`} className="btn btn-secondary btn-sm">
              {label}
            </a>
          ))}
        </nav>
      </header>

      <div className="mt-12 space-y-16">
        {/* ================= TOKENS ================= */}
        <Section id="tokens" title="Tokens" intro="Definidos em tailwind.config.js. Use sempre o token, nunca o hexadecimal direto.">
          <Block title="Cores">
            <div className="space-y-6">
              {COLORS.map((g) => (
                <div key={g.group}>
                  <p className="mb-3 text-sm font-semibold text-ink-muted">{g.group}</p>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                    {g.items.map((c) => (
                      <div key={c.token} className="card overflow-hidden">
                        <div className="h-20 border-b border-line" style={{ background: c.hex }} />
                        <div className="p-3">
                          <p className="text-sm font-semibold">{c.name}</p>
                          <p className="price text-sm text-ink-muted">{c.hex}</p>
                          <p className="mt-1 font-mono text-xs text-ink-subtle">{c.token}</p>
                          <p className="mt-1 text-xs text-ink-muted">{c.use}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Block>

          <Block title="Tipografia" note="Inter (variável). Preços sempre com tabular-nums para alinhar dígitos.">
            <div className="card divide-y divide-line">
              {TYPE_SCALE.map((t) => (
                <div key={t.name} className="grid grid-cols-1 gap-2 p-4 sm:grid-cols-12 sm:items-center">
                  <span className="text-sm font-semibold sm:col-span-2">{t.name}</span>
                  <span className="price text-sm text-ink-muted sm:col-span-3">{t.spec}</span>
                  <span className={`sm:col-span-7 ${t.cls}`}>{t.sample}</span>
                </div>
              ))}
            </div>
          </Block>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
            <Block title="Espaçamento (8pt)" note="Múltiplos de 8; 4 só para ajustes finos.">
              <div className="card space-y-3 p-6">
                {[4, 8, 16, 24, 32, 48, 64].map((n) => (
                  <div key={n} className="flex items-center gap-4">
                    <span className="price w-10 text-sm text-ink-muted">{n}px</span>
                    <span className="h-4 rounded-sm bg-primary/80" style={{ width: n * 2 }} />
                  </div>
                ))}
              </div>
            </Block>
            <Block title="Raios" note="8px controles · 12px cards/modais · 999px pills.">
              <div className="card flex items-end gap-6 p-6">
                {[
                  ['8px', 'rounded-control', 'Botão / input'],
                  ['12px', 'rounded-card', 'Card / modal'],
                  ['999px', 'rounded-pill', 'Pill'],
                ].map(([v, cls, use]) => (
                  <div key={v} className="flex flex-col items-center gap-2 text-center">
                    <span className={`block h-16 w-16 border-2 border-primary bg-primary-soft ${cls}`} />
                    <span className="price text-sm font-semibold">{v}</span>
                    <span className="text-xs text-ink-muted">{use}</span>
                  </div>
                ))}
              </div>
            </Block>
            <Block title="Elevação e foco" note="Anel de foco de 2px visível em todo elemento interativo.">
              <div className="card flex flex-wrap items-center gap-6 p-6">
                <span className="flex h-16 w-24 items-center justify-center rounded-card border border-line bg-surface text-xs shadow-card">card</span>
                <span className="flex h-16 w-24 items-center justify-center rounded-card border border-line bg-surface text-xs shadow-raised">hover</span>
                <span className="flex h-16 w-24 items-center justify-center rounded-card bg-surface text-xs shadow-overlay">modal</span>
                <span className="flex h-12 w-24 items-center justify-center rounded-control border border-line-strong bg-surface text-xs outline outline-2 outline-offset-2 outline-primary">
                  foco 2px
                </span>
              </div>
            </Block>
          </div>

          <Block title="Grid" note="Desktop 1440×900: 12 colunas, margens de 80px, gutter de 24px. Alvos de toque ≥ 44px.">
            <div className="card p-6">
              <div className="grid grid-cols-12 gap-6">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="price flex h-16 items-end justify-center rounded-control bg-primary-soft pb-2 text-xs text-primary">
                    {i + 1}
                  </div>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-12 gap-6 text-xs text-ink-muted">
                <span className="col-span-3 rounded-control border border-dashed border-line-strong p-2 text-center">Filtros · 3 col</span>
                <span className="col-span-9 rounded-control border border-dashed border-line-strong p-2 text-center">Grade de produtos · 9 col (3 cards)</span>
              </div>
            </div>
          </Block>
        </Section>

        {/* ================= COMPONENTES ================= */}
        <Section id="componentes" title="Componentes" intro="Estados: Default, Hover, Focus, Loading, Disabled, Error e Skeleton.">
          <Block title="Button — Primary">
            <StateGrid cells={buttonCells('primary', 'Adicionar')} />
          </Block>
          <Block title="Button — Secondary">
            <StateGrid cells={buttonCells('secondary', 'Continuar')} />
          </Block>
          <Block title="Button — Danger">
            <StateGrid cells={buttonCells('danger', 'Cancelar')} />
          </Block>

          <Block title="InputField" note="Erro inline com ícone + texto (não só cor), ligado ao campo por aria-describedby.">
            <StateGrid
              cols="lg:grid-cols-4"
              cells={[
                { state: 'Default (vazio)', node: <InputField className="w-full" label="E-mail" placeholder="nome@email.com" /> },
                { state: 'Hover', node: <InputField className="w-full" label="E-mail" placeholder="nome@email.com" forceState="hover" /> },
                { state: 'Focus', node: <InputField className="w-full" label="E-mail" placeholder="nome@email.com" forceState="focus" /> },
                { state: 'Preenchido', node: <InputField className="w-full" label="E-mail" defaultValue="ana@teste.com" /> },
                { state: 'Loading', node: <InputField className="w-full" label="E-mail" defaultValue="ana@teste.com" loading readOnly /> },
                { state: 'Disabled', node: <InputField className="w-full" label="E-mail" defaultValue="ana@teste.com" disabled /> },
                {
                  state: 'Error',
                  node: <InputField className="w-full" label="E-mail" defaultValue="ana@teste" error="Digite um e-mail válido. Ex.: nome@email.com" />,
                },
                { state: 'Skeleton', node: <div className="w-full"><InputFieldSkeleton /></div> },
                { state: 'Senha + dica', node: <InputField className="w-full" label="Senha" type="password" hint="Mínimo de 8 caracteres." /> },
                { state: 'Com ícone', node: <InputField className="w-full" label="Buscar" placeholder="Buscar produtos" leftIcon={<Search size={18} />} /> },
              ]}
            />
          </Block>

          <Block title="ProductCard" note="Estoque: disponível (>5), últimas unidades (1–5), esgotado (0, botão desabilitado).">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { state: 'Default · Disponível', node: <ProductCard product={demo({})} quantityInCart={0} onAdd={() => undefined} /> },
                {
                  state: 'Hover · Com desconto',
                  node: (
                    <ProductCard
                      product={demo({ nome: 'Mouse Sem Fio', descricao: 'Sensor óptico 1600 DPI.', preco: 129.9, discountPercentage: 10, discountedPrice: 116.91 })}
                      quantityInCart={0}
                      onAdd={() => undefined}
                      forceState="hover"
                    />
                  ),
                },
                { state: 'Focus · Últimas unidades', node: <ProductCard product={demo({ estoque: 3 })} quantityInCart={0} onAdd={() => undefined} forceState="focus" /> },
                { state: 'Loading', node: <ProductCard product={demo({})} quantityInCart={0} onAdd={() => undefined} loading /> },
                { state: 'Disabled · Esgotado', node: <ProductCard product={demo({ nome: 'Monitor 27" 4K', estoque: 0 })} quantityInCart={0} onAdd={() => undefined} /> },
                { state: 'Disabled · Máximo no carrinho', node: <ProductCard product={demo({ estoque: 2 })} quantityInCart={2} onAdd={() => undefined} /> },
                {
                  state: 'Error',
                  node: <ProductCard product={demo({ estoque: 3 })} quantityInCart={0} onAdd={() => undefined} errorMessage="Não foi possível adicionar. Tente novamente." />,
                },
                { state: 'Skeleton', node: <ProductCardSkeleton /> },
              ].map((c) => (
                <div key={c.state} className="flex flex-col gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">{c.state}</span>
                  {c.node}
                </div>
              ))}
            </div>
          </Block>

          <Block title="StatusPill" note="Não interativo: sem hover/foco. Sempre texto + ponto colorido (a cor nunca é o único sinal).">
            <StateGrid
              cells={[
                { state: 'Default', node: <div className="flex flex-col items-start gap-2"><StockPill state="available" /><OrderStatusPill status="paid" /></div> },
                { state: 'Hover', node: <NA why="não interativo" /> },
                { state: 'Focus', node: <NA why="não interativo" /> },
                { state: 'Loading', node: <StatusPill tone="info" loading>Processando</StatusPill> },
                { state: 'Disabled', node: <StatusPill tone="neutral">Indisponível</StatusPill> },
                { state: 'Error', node: <div className="flex flex-col items-start gap-2"><StockPill state="out" /><OrderStatusPill status="cancelled" /></div> },
                { state: 'Skeleton', node: <StatusPillSkeleton /> },
              ]}
            />
            <div className="card mt-4 flex flex-wrap gap-3 p-6">
              <StockPill state="available" />
              <StockPill state="low" estoque={3} />
              <StockPill state="low" estoque={1} />
              <StockPill state="out" />
              <OrderStatusPill status="paid" />
              <OrderStatusPill status="pending" />
              <OrderStatusPill status="cancelled" />
              <StatusPill tone="info">−10%</StatusPill>
            </div>
          </Block>

          <Block title="AlertBanner" note="Erros e avisos usam role=alert; informação e sucesso usam role=status.">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {[
                { state: 'Default · Info', node: <AlertBanner tone="info" title="Seus itens continuam salvos." /> },
                { state: 'Default · Sucesso', node: <AlertBanner tone="success" title="Pedido #12 cancelado." onDismiss={() => undefined} /> },
                {
                  state: 'Atenção · Sessão expirada',
                  node: (
                    <AlertBanner tone="warning" title="Sua sessão expirou. Faça login novamente para continuar." actions={<Button size="sm">Entrar novamente</Button>}>
                      Seus itens continuam salvos.
                    </AlertBanner>
                  ),
                },
                {
                  state: 'Error',
                  node: (
                    <AlertBanner tone="error" title="O pagamento não foi concluído." actions={<Button size="sm" variant="secondary">Tentar novamente</Button>}>
                      Seu pedido #12 continua salvo.
                    </AlertBanner>
                  ),
                },
                { state: 'Loading', node: <AlertBanner tone="info" loading title="Processando pagamento…">Não feche esta página.</AlertBanner> },
                {
                  state: 'Hover / Focus (botão fechar e ação)',
                  node: (
                    <AlertBanner tone="info" title="Entre para ver seus pedidos." actions={<Button size="sm" forceState="focus">Entrar</Button>} onDismiss={() => undefined} />
                  ),
                },
                {
                  state: 'Disabled (ação indisponível)',
                  node: <AlertBanner tone="warning" title="Ajuste o carrinho para continuar." actions={<Button size="sm" disabled>Confirmar pedido</Button>}>Há itens sem estoque suficiente.</AlertBanner>,
                },
                { state: 'Skeleton', node: <AlertBannerSkeleton /> },
              ].map((c) => (
                <div key={c.state} className="flex flex-col gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">{c.state}</span>
                  {c.node}
                </div>
              ))}
            </div>
          </Block>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
            <Block title="Stepper (checkout)">
              <div className="card space-y-6 p-6">
                <Stepper steps={[{ label: 'Pedido' }, { label: 'Pagamento' }]} current={1} />
                <Stepper steps={[{ label: 'Pedido' }, { label: 'Pagamento' }]} current={2} />
              </div>
            </Block>
            <Block title="Quantidade (carrinho)" note="Botões de 44×44px. No 1, “−” remove o item.">
              <div className="card flex items-center gap-6 p-6">
                <QuantityStepper value={qty} max={3} onChange={(v) => setQty(Math.max(1, v))} label="Quantidade de exemplo" />
                <span className="text-sm text-ink-muted">Máximo = estoque ({qty >= 3 ? 'atingido' : '3'})</span>
              </div>
            </Block>
          </div>
        </Section>

        {/* ================= PADRÕES ================= */}
        <Section id="padroes" title="Padrões de tela" intro="Como os componentes se combinam nos estados principais.">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Block title="Carrinho vazio">
              <div className="card flex flex-col items-center px-6 py-12 text-center">
                <p className="text-lg font-semibold">Seu carrinho está vazio.</p>
                <p className="mt-1 text-ink-muted">Adicione produtos do catálogo.</p>
                <Button className="mt-6">Ver produtos</Button>
              </div>
            </Block>
            <Block title="Confirmação de cancelamento">
              <div className="card p-6 shadow-overlay">
                <p className="text-xl font-semibold">Cancelar pedido #12?</p>
                <p className="mt-1 text-ink-muted">Esta ação não pode ser desfeita.</p>
                <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <Button variant="secondary">Manter pedido</Button>
                  <Button variant="danger">Cancelar pedido</Button>
                </div>
              </div>
            </Block>
            <Block title="Pagamento">
              <div className="card p-6">
                <div className="flex items-baseline justify-between rounded-control bg-canvas p-4">
                  <span className="text-ink-muted">Valor a pagar</span>
                  <span className="price text-2xl font-semibold">R$ 658,90</span>
                </div>
                <Button className="mt-6" fullWidth leftIcon={<Lock size={18} />}>
                  Pagar R$ 658,90
                </Button>
              </div>
            </Block>
          </div>
        </Section>

        {/* ================= FERRAMENTAS ================= */}
        <Section id="ferramentas" title="Ferramentas de teste" intro="Apoio ao teste de usuário (T3). Gera um 401 real na API, sem simulação visual.">
          <div className="card max-w-2xl space-y-4 p-6">
            <p className="text-[15px]">
              <strong>Simular sessão expirada:</strong> invalida o token salvo. O carrinho e o pedido em andamento continuam salvos.
            </p>
            <Button variant="secondary" onClick={expireSession} disabled={!isAuthenticated}>
              Invalidar token agora
            </Button>
            {!isAuthenticated && <p className="text-sm text-ink-muted">Entre na conta para usar esta ferramenta.</p>}
            {toolMsg && <AlertBanner tone="info" title={toolMsg} />}
          </div>
        </Section>
      </div>
    </div>
  );
}

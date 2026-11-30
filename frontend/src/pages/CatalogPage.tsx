import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { ProductCard, ProductCardSkeleton } from '../components/ProductCard';
import { AlertBanner } from '../components/ui/AlertBanner';
import { Button } from '../components/ui/Button';
import { InputField } from '../components/ui/InputField';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useUI } from '../context/UIContext';
import { ApiError, isAuthError } from '../lib/api';
import { effectivePrice, hasDiscount, stockState } from '../lib/domain';
import { plural } from '../lib/format';
import { productsApi } from '../services';
import type { Product } from '../types/api';

type Sort = 'relevancia' | 'menor-preco' | 'maior-preco' | 'nome';
type LoadState = 'loading' | 'ready' | 'error' | 'auth';

const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

function Checkbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px] text-ink">
      <input
        type="checkbox"
        className="h-5 w-5 rounded border-line-strong text-primary accent-primary"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  );
}

export function CatalogPage() {
  const { isAuthenticated, status } = useAuth();
  const { add, quantityOf, syncWithProducts } = useCart();
  const { openAuth } = useUI();
  const [params, setParams] = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [state, setState] = useState<LoadState>('loading');
  const [errorMsg, setErrorMsg] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const query = params.get('busca') ?? '';
  const onlyAvailable = params.get('disponiveis') === '1';
  const onlyDiscount = params.get('ofertas') === '1';
  const minPrice = params.get('min') ?? '';
  const maxPrice = params.get('max') ?? '';
  const sort = (params.get('ordem') as Sort) || 'relevancia';

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const load = useCallback(async () => {
    setState('loading');
    try {
      const list = await productsApi.list();
      setProducts(list);
      syncWithProducts(list);
      setState('ready');
    } catch (e) {
      if (isAuthError(e)) setState('auth');
      else {
        setErrorMsg(e instanceof ApiError && e.status === 0 ? e.message : 'Tente novamente em instantes.');
        setState('error');
      }
    }
  }, [syncWithProducts]);

  // Recarrega quando o usuário entra/sai (a API atual exige login para listar produtos).
  useEffect(() => {
    void load();
  }, [load, isAuthenticated]);

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    const min = minPrice ? Number(minPrice.replace(',', '.')) : null;
    const max = maxPrice ? Number(maxPrice.replace(',', '.')) : null;
    const list = products.filter((p) => {
      if (q && !normalize(`${p.nome} ${p.descricao ?? ''}`).includes(q)) return false;
      if (onlyAvailable && stockState(p.estoque) === 'out') return false;
      if (onlyDiscount && !hasDiscount(p)) return false;
      const price = effectivePrice(p);
      if (min != null && !Number.isNaN(min) && price < min) return false;
      if (max != null && !Number.isNaN(max) && price > max) return false;
      return true;
    });
    const sorted = [...list];
    if (sort === 'menor-preco') sorted.sort((a, b) => effectivePrice(a) - effectivePrice(b));
    else if (sort === 'maior-preco') sorted.sort((a, b) => effectivePrice(b) - effectivePrice(a));
    else if (sort === 'nome') sorted.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    else sorted.sort((a, b) => Number(stockState(a.estoque) === 'out') - Number(stockState(b.estoque) === 'out'));
    return sorted;
  }, [products, query, onlyAvailable, onlyDiscount, minPrice, maxPrice, sort]);

  const activeFilters = [onlyAvailable, onlyDiscount, !!minPrice, !!maxPrice, !!query].filter(Boolean).length;
  const clearFilters = () => setParams(new URLSearchParams(), { replace: true });

  const handleAdd = (p: Product) => {
    add(p);
    setAnnouncement(`${p.nome} adicionado ao carrinho.`);
  };

  const filters = (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-ink">Disponibilidade</legend>
        <Checkbox label="Somente disponíveis" checked={onlyAvailable} onChange={(v) => setParam('disponiveis', v ? '1' : null)} />
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-ink">Ofertas</legend>
        <Checkbox label="Com desconto" checked={onlyDiscount} onChange={(v) => setParam('ofertas', v ? '1' : null)} />
      </fieldset>
      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-ink">Preço (R$)</legend>
        <div className="grid grid-cols-2 gap-3">
          <InputField label="Mínimo" inputMode="decimal" placeholder="0" value={minPrice} onChange={(e) => setParam('min', e.target.value.replace(/[^\d.,]/g, '') || null)} />
          <InputField label="Máximo" inputMode="decimal" placeholder="Sem limite" value={maxPrice} onChange={(e) => setParam('max', e.target.value.replace(/[^\d.,]/g, '') || null)} />
        </div>
      </fieldset>
      {activeFilters > 0 && (
        <Button variant="secondary" fullWidth onClick={clearFilters}>
          Limpar filtros
        </Button>
      )}
    </div>
  );

  return (
    <div className="page-container py-8 lg:py-12">
      <div className="flex flex-col gap-1">
        <h1 className="text-[28px] font-semibold leading-tight tracking-tight sm:text-[32px]">Produtos</h1>
        <p className="text-ink-muted">Tecnologia com estoque e preço atualizados.</p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Filtros */}
        <aside className="lg:col-span-3" aria-label="Filtros">
          <div className="lg:hidden">
            <Button
              variant="secondary"
              fullWidth
              leftIcon={<SlidersHorizontal size={18} />}
              aria-expanded={filtersOpen}
              aria-controls="painel-filtros"
              onClick={() => setFiltersOpen((o) => !o)}
            >
              Filtros{activeFilters ? ` (${activeFilters})` : ''}
            </Button>
          </div>
          <div id="painel-filtros" className={`card mt-4 p-6 lg:sticky lg:top-24 lg:mt-0 lg:block ${filtersOpen ? 'block' : 'hidden'}`}>
            <h2 className="mb-4 hidden text-base font-semibold lg:block">Filtros</h2>
            {filters}
          </div>
        </aside>

        {/* Resultados */}
        <section className="lg:col-span-9" aria-label="Resultados">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <InputField
              className="flex-1"
              label="Buscar produtos"
              type="search"
              placeholder="Buscar por nome ou descrição"
              leftIcon={<Search size={18} />}
              value={query}
              onChange={(e) => setParam('busca', e.target.value || null)}
            />
            <div className="sm:w-64">
              <label htmlFor="ordem" className="mb-2 block text-sm font-medium text-ink">
                Ordenar por
              </label>
              <select
                id="ordem"
                className="field-input cursor-pointer appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 fill=%22none%22 stroke=%22%23475569%22 stroke-width=%222%22><path d=%22m4 6 4 4 4-4%22/></svg>')] bg-[right_16px_center] bg-no-repeat pr-10"
                value={sort}
                onChange={(e) => setParam('ordem', e.target.value === 'relevancia' ? null : e.target.value)}
              >
                <option value="relevancia">Disponíveis primeiro</option>
                <option value="menor-preco">Menor preço</option>
                <option value="maior-preco">Maior preço</option>
                <option value="nome">Nome (A–Z)</option>
              </select>
            </div>
          </div>

          <p className="mt-4 text-sm text-ink-muted" aria-live="polite">
            {state === 'ready' ? plural(filtered.length, 'produto encontrado', 'produtos encontrados') : state === 'loading' ? 'Carregando produtos…' : ''}
          </p>
          <p className="sr-only" aria-live="polite">
            {announcement}
          </p>

          <div className="mt-4">
            {state === 'loading' && (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
                {Array.from({ length: 6 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            )}

            {state === 'auth' &&
              (status === 'expired' ? null : (
                <AlertBanner
                  tone="info"
                  title="Entre na sua conta para ver os produtos."
                  actions={
                    <>
                      <Button size="sm" onClick={() => openAuth()}>Entrar</Button>
                      <Button size="sm" variant="secondary" onClick={() => openAuth({ tab: 'register' })}>
                        Criar conta
                      </Button>
                    </>
                  }
                >
                  Seus itens no carrinho continuam salvos.
                </AlertBanner>
              ))}

            {state === 'error' && (
              <AlertBanner
                tone="error"
                title="Não foi possível carregar os produtos."
                actions={
                  <Button size="sm" variant="secondary" onClick={load}>
                    Tentar novamente
                  </Button>
                }
              >
                {errorMsg}
              </AlertBanner>
            )}

            {state === 'ready' && products.length === 0 && (
              <AlertBanner tone="info" title="Nenhum produto cadastrado ainda." />
            )}

            {state === 'ready' && products.length > 0 && filtered.length === 0 && (
              <div className="card flex flex-col items-center px-6 py-16 text-center">
                <Search size={28} className="text-ink-subtle" aria-hidden="true" />
                <p className="mt-4 text-lg font-semibold">Nenhum produto encontrado.</p>
                <p className="mt-1 text-ink-muted">Tente outro termo ou remova filtros.</p>
                <Button className="mt-6" variant="secondary" onClick={clearFilters}>
                  Limpar filtros
                </Button>
              </div>
            )}

            {state === 'ready' && filtered.length > 0 && (
              <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((p) => (
                  <li key={p.id}>
                    <ProductCard product={p} quantityInCart={quantityOf(p.id)} onAdd={handleAdd} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

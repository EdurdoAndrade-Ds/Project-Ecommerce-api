import { Link, NavLink } from 'react-router-dom';
import { LogOut, ShoppingCart, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useUI } from '../context/UIContext';
import { Button } from './ui/Button';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex h-11 items-center rounded-control px-3 text-[15px] font-medium transition-colors ${
    isActive ? 'text-primary' : 'text-ink-muted hover:bg-slate-100 hover:text-ink'
  }`;

export function Logo() {
  return (
    <Link to="/" className="flex h-11 items-center gap-2 rounded-control" aria-label="E-Commerce Platform, página inicial">
      <img src="/favicon.svg" alt="" className="h-8 w-8" />
      <span className="hidden text-[17px] font-semibold tracking-tight text-ink sm:inline">E-Commerce Platform</span>
    </Link>
  );
}

export function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const { count } = useCart();
  const { openCart, openAuth } = useUI();
  const firstName = (user?.name ?? user?.username ?? '').split(/[\s@]/)[0];

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
      <div className="page-container flex h-16 items-center gap-4">
        <Logo />
        <nav aria-label="Principal" className="ml-2 flex items-center gap-1">
          <NavLink to="/" end className={navClass}>
            Catálogo
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/pedidos" className={navClass}>
              Meus pedidos
            </NavLink>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <span className="hidden items-center gap-2 text-[15px] text-ink-muted md:flex">
                <User size={18} aria-hidden="true" />
                Olá, <strong className="font-semibold text-ink">{firstName}</strong>
              </span>
              <Button variant="ghost" size="sm" onClick={logout} leftIcon={<LogOut size={18} />}>
                Sair
              </Button>
            </>
          ) : (
            <Button variant="secondary" size="sm" onClick={() => openAuth()}>
              Entrar
            </Button>
          )}
          <button
            type="button"
            onClick={openCart}
            className="btn btn-secondary btn-sm relative"
            aria-label={`Carrinho de compras, ${count} ${count === 1 ? 'item' : 'itens'}`}
          >
            <ShoppingCart size={20} aria-hidden="true" />
            <span className="hidden sm:inline">Carrinho</span>
            {count > 0 && (
              <span className="price absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-pill bg-primary px-1.5 text-xs font-semibold text-white">
                {count > 99 ? '99+' : count}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

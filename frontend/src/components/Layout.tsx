import { Outlet, useLocation } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AuthModal } from './AuthModal';
import { CartDrawer } from './CartDrawer';
import { Header } from './Header';
import { SessionExpiredAlert } from './SessionAlerts';

/** Rotas que mostram o aviso de sessão expirada no próprio conteúdo. */
const INLINE_SESSION_ROUTES = ['/checkout', '/pedidos'];

export function Layout() {
  const { status, dismissExpired } = useAuth();
  const { pathname } = useLocation();
  const showGlobalExpired = status === 'expired' && !INLINE_SESSION_ROUTES.some((r) => pathname.startsWith(r));

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#conteudo"
        className="sr-only z-50 rounded-control bg-primary px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Pular para o conteúdo
      </a>
      <Header />
      {showGlobalExpired && (
        <div className="page-container pt-6">
          <SessionExpiredAlert onDismiss={dismissExpired} />
        </div>
      )}
      <main id="conteudo" tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>
      <footer className="mt-16 border-t border-line bg-surface">
        <div className="page-container flex h-16 items-center justify-between text-sm text-ink-muted">
          <span>© {new Date().getFullYear()} E-Commerce Platform</span>
          <Link to="/design-system" className="inline-flex min-h-11 items-center rounded-control hover:text-ink">
            Design System
          </Link>
        </div>
      </footer>
      <CartDrawer />
      <AuthModal />
    </div>
  );
}

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

export type AuthTab = 'login' | 'register';
/** Contexto que abriu o modal: muda a mensagem exibida. */
export type AuthReason = 'default' | 'checkout' | 'expired';

interface AuthModalState {
  open: boolean;
  tab: AuthTab;
  reason: AuthReason;
}

interface UIContextValue {
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  authModal: AuthModalState;
  openAuth: (opts?: { tab?: AuthTab; reason?: AuthReason }) => void;
  closeAuth: () => void;
  setAuthTab: (tab: AuthTab) => void;
}

const UIContext = createContext<UIContextValue | null>(null);

export function UIProvider({ children }: { children: ReactNode }) {
  const [cartOpen, setCartOpen] = useState(false);
  const [authModal, setAuthModal] = useState<AuthModalState>({ open: false, tab: 'login', reason: 'default' });

  const openAuth = useCallback((opts?: { tab?: AuthTab; reason?: AuthReason }) => {
    setCartOpen(false);
    setAuthModal({ open: true, tab: opts?.tab ?? 'login', reason: opts?.reason ?? 'default' });
  }, []);

  return (
    <UIContext.Provider
      value={{
        cartOpen,
        openCart: () => setCartOpen(true),
        closeCart: () => setCartOpen(false),
        authModal,
        openAuth,
        closeAuth: () => setAuthModal((s) => ({ ...s, open: false })),
        setAuthTab: (tab) => setAuthModal((s) => ({ ...s, tab })),
      }}
    >
      {children}
    </UIContext.Provider>
  );
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI fora do UIProvider');
  return ctx;
}

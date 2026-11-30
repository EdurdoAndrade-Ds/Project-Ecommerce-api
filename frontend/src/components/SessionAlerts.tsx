import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import { AlertBanner } from './ui/AlertBanner';
import { Button } from './ui/Button';

/** "Sessão expirada": aparece após 401/403 com token. Carrinho e pedido em andamento são preservados. */
export function SessionExpiredAlert({ context, onDismiss }: { context?: string; onDismiss?: () => void }) {
  const { openAuth } = useUI();
  return (
    <AlertBanner
      tone="warning"
      title="Sua sessão expirou. Faça login novamente para continuar."
      onDismiss={onDismiss}
      actions={<Button size="sm" onClick={() => openAuth({ reason: 'expired' })}>Entrar novamente</Button>}
    >
      {context ?? 'Seus itens continuam salvos.'}
    </AlertBanner>
  );
}

/** Pede login em páginas que exigem conta, diferenciando "nunca entrou" de "sessão expirou". */
export function LoginRequired({ message }: { message: string }) {
  const { status } = useAuth();
  const { openAuth } = useUI();
  if (status === 'expired') return <SessionExpiredAlert />;
  return (
    <AlertBanner
      tone="info"
      title={message}
      actions={
        <>
          <Button size="sm" onClick={() => openAuth()}>Entrar</Button>
          <Button size="sm" variant="secondary" onClick={() => openAuth({ tab: 'register' })}>
            Criar conta
          </Button>
        </>
      }
    />
  );
}

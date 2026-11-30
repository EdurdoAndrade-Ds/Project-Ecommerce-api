import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { Skeleton } from './Skeleton';
import { Spinner } from './Spinner';

export type AlertTone = 'info' | 'success' | 'warning' | 'error';

const styles: Record<AlertTone, { box: string; icon: ReactNode }> = {
  info: { box: 'border-primary/30 bg-primary-soft', icon: <Info className="text-primary" size={20} /> },
  success: { box: 'border-success/30 bg-success-soft', icon: <CheckCircle2 className="text-success" size={20} /> },
  warning: { box: 'border-warning/40 bg-warning-soft', icon: <AlertTriangle className="text-warning" size={20} /> },
  error: { box: 'border-danger/30 bg-danger-soft', icon: <XCircle className="text-danger" size={20} /> },
};

export interface AlertBannerProps {
  tone: AlertTone;
  title: string;
  children?: ReactNode;
  /** Botões de ação (ex.: "Entrar", "Tentar novamente"). */
  actions?: ReactNode;
  onDismiss?: () => void;
  /** Mostra spinner no lugar do ícone (ex.: "Processando pagamento"). */
  loading?: boolean;
  className?: string;
}

/**
 * Mensagem de sistema. Erros usam role="alert" (anunciados de imediato);
 * os demais usam role="status".
 */
export function AlertBanner({ tone, title, children, actions, onDismiss, loading, className = '' }: AlertBannerProps) {
  const s = styles[tone];
  return (
    <div
      role={tone === 'error' || tone === 'warning' ? 'alert' : 'status'}
      className={`flex gap-3 rounded-card border p-4 animate-pop-in ${s.box} ${className}`}
    >
      <span className="mt-0.5 shrink-0" aria-hidden="true">
        {loading ? <Spinner className="h-5 w-5 text-primary" /> : s.icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-ink">{title}</p>
        {children && <div className="mt-1 text-sm text-ink-muted">{children}</div>}
        {actions && <div className="mt-3 flex flex-wrap gap-2">{actions}</div>}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-control text-ink-subtle hover:bg-black/5 hover:text-ink"
          aria-label="Fechar aviso"
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
}

export function AlertBannerSkeleton() {
  return (
    <div className="flex gap-3 rounded-card border border-line bg-surface p-4" aria-hidden="true">
      <Skeleton className="h-5 w-5 rounded-pill" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  );
}

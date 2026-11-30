import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Skeleton } from './Skeleton';
import { Spinner } from './Spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
export type ButtonSize = 'md' | 'sm' | 'icon';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  /** Texto lido por leitores de tela enquanto carrega (ex.: "Processando pagamento"). */
  loadingText?: string;
  /** Estado de erro: borda vermelha (ex.: ação que falhou e pode ser repetida). */
  error?: boolean;
  leftIcon?: ReactNode;
  fullWidth?: boolean;
  /** Apenas para /design-system: força o visual de hover/focus. */
  forceState?: 'hover' | 'focus';
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    loadingText,
    error = false,
    leftIcon,
    fullWidth,
    forceState,
    className = '',
    children,
    disabled,
    type = 'button',
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={`btn btn-${variant} btn-${size} ${fullWidth ? 'w-full' : ''} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-error={error || undefined}
      data-force={forceState}
      {...rest}
    >
      {loading ? <Spinner /> : leftIcon}
      {loading && loadingText ? loadingText : children}
    </button>
  );
});

export function ButtonSkeleton({ className = 'h-12 w-40' }: { className?: string }) {
  return <Skeleton className={className} />;
}

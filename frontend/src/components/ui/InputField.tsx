import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { Skeleton } from './Skeleton';
import { Spinner } from './Spinner';

export interface InputFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label: string;
  /** Texto de apoio curto, exibido abaixo do campo. */
  hint?: string;
  /** Mensagem de erro inline (ativa aria-invalid). */
  error?: string;
  loading?: boolean;
  leftIcon?: ReactNode;
  hideLabel?: boolean;
  forceState?: 'hover' | 'focus';
}

export const InputField = forwardRef<HTMLInputElement, InputFieldProps>(function InputField(
  { label, hint, error, loading, leftIcon, hideLabel, forceState, id, type = 'text', className = '', disabled, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const [reveal, setReveal] = useState(false);
  const isPassword = type === 'password';
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div className={className}>
      <label
        htmlFor={inputId}
        className={hideLabel ? 'sr-only' : 'mb-2 block text-sm font-medium text-ink'}
      >
        {label}
      </label>
      <div className="relative">
        {leftIcon && (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-subtle">{leftIcon}</span>
        )}
        <input
          ref={ref}
          id={inputId}
          type={isPassword && reveal ? 'text' : type}
          className={`field-input ${leftIcon ? 'pl-11' : ''} ${isPassword || loading ? 'pr-12' : ''}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          aria-busy={loading || undefined}
          disabled={disabled}
          data-force={forceState}
          {...rest}
        />
        {loading && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-subtle">
            <Spinner />
          </span>
        )}
        {isPassword && !loading && (
          <button
            type="button"
            onClick={() => setReveal((r) => !r)}
            className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-control text-ink-subtle hover:text-ink"
            aria-label={reveal ? 'Ocultar senha' : 'Mostrar senha'}
            aria-pressed={reveal}
            disabled={disabled}
          >
            {reveal ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && (
        <p id={errorId} className="mt-2 flex items-start gap-1.5 text-sm text-danger-text">
          <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
      {hint && !error && (
        <p id={hintId} className="mt-2 text-sm text-ink-muted">
          {hint}
        </p>
      )}
    </div>
  );
});

export function InputFieldSkeleton() {
  return (
    <div aria-hidden="true">
      <Skeleton className="mb-2 h-4 w-24" />
      <Skeleton className="h-12 w-full" />
    </div>
  );
}

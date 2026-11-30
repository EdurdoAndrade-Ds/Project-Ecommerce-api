import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useUI, type AuthTab } from '../context/UIContext';
import { ApiError, isNetworkError } from '../lib/api';
import { AlertBanner } from './ui/AlertBanner';
import { Button } from './ui/Button';
import { InputField } from './ui/InputField';
import { Modal } from './ui/Modal';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errors = Partial<Record<'identifier' | 'name' | 'email' | 'password', string>>;

function validateLogin(identifier: string, password: string): Errors {
  const e: Errors = {};
  if (!identifier.trim()) e.identifier = 'Informe seu e-mail.';
  if (!password) e.password = 'Informe sua senha.';
  return e;
}

function validateRegister(name: string, email: string, password: string): Errors {
  const e: Errors = {};
  if (!name.trim()) e.name = 'Informe seu nome.';
  if (!email.trim()) e.email = 'Informe seu e-mail.';
  else if (!EMAIL_RE.test(email.trim())) e.email = 'Digite um e-mail válido. Ex.: nome@email.com';
  if (!password) e.password = 'Crie uma senha.';
  else if (password.length < 8) e.password = 'A senha precisa ter pelo menos 8 caracteres.';
  else if (password.length > 100) e.password = 'A senha pode ter no máximo 100 caracteres.';
  return e;
}

/** Converte erros de validação da API (campo -> mensagem) para os campos do formulário. */
function mapApiFields(fields: Record<string, string>): Errors {
  const e: Errors = {};
  if (fields.name) e.name = 'Informe seu nome.';
  if (fields.email || fields.username) e.email = 'Digite um e-mail válido. Ex.: nome@email.com';
  if (fields.password) e.password = 'A senha precisa ter entre 8 e 100 caracteres.';
  return e;
}

export function AuthModal() {
  const { authModal, closeAuth, setAuthTab } = useUI();
  const { login, register } = useAuth();
  const { count } = useCart();
  const { open, tab, reason } = authModal;

  const [identifier, setIdentifier] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  // Limpa erros e senha ao trocar de aba ou reabrir.
  useEffect(() => {
    setErrors({});
    setFormError(null);
    setPassword('');
  }, [tab, open]);

  const switchTab = (t: AuthTab) => {
    setAuthTab(t);
    if (t === 'register' && !email && EMAIL_RE.test(identifier)) setEmail(identifier);
    if (t === 'login' && !identifier && email) setIdentifier(email);
    requestAnimationFrame(() => firstFieldRef.current?.focus());
  };

  const focusFirstError = (e: Errors) => {
    const key = (['identifier', 'name', 'email', 'password'] as const).find((k) => e[k]);
    if (key) document.getElementById(`auth-${key}`)?.focus();
  };

  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    setFormError(null);
    const v = tab === 'login' ? validateLogin(identifier, password) : validateRegister(name, email, password);
    setErrors(v);
    if (Object.keys(v).length) {
      focusFirstError(v);
      return;
    }
    setSubmitting(true);
    try {
      if (tab === 'login') await login(identifier, password);
      else await register(name, email, password);
      setIdentifier('');
      setName('');
      setEmail('');
      setPassword('');
      closeAuth();
    } catch (err) {
      if (isNetworkError(err)) setFormError((err as ApiError).message);
      else if (err instanceof ApiError && tab === 'login' && err.status === 401) {
        setFormError(/desativado/i.test(err.message) ? 'Esta conta está desativada.' : 'E-mail ou senha incorretos.');
      } else if (err instanceof ApiError && tab === 'register' && err.status === 400) {
        if (err.fields) {
          const mapped = mapApiFields(err.fields);
          setErrors(mapped);
          focusFirstError(mapped);
        } else if (/existe/i.test(err.message)) {
          setErrors({ email: 'Já existe uma conta com este e-mail. Use a aba Entrar.' });
          focusFirstError({ email: 'x' });
        } else setFormError('Não foi possível criar a conta. Tente novamente.');
      } else {
        setFormError(tab === 'login' ? 'Não foi possível entrar. Tente novamente.' : 'Não foi possível criar a conta. Tente novamente.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const clearError = (k: keyof Errors) => errors[k] && setErrors((e) => ({ ...e, [k]: undefined }));

  const description =
    reason === 'expired'
      ? 'Sua sessão expirou. Faça login novamente para continuar.'
      : reason === 'checkout'
        ? 'Entre ou crie sua conta para finalizar a compra.'
        : undefined;

  return (
    <Modal open={open} onClose={closeAuth} title={tab === 'login' ? 'Entrar' : 'Criar conta'} description={description} size="sm">
      <div role="tablist" aria-label="Acesso à conta" className="grid grid-cols-2 rounded-control bg-slate-100 p-1">
        {(
          [
            ['login', 'Entrar'],
            ['register', 'Criar Conta'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            role="tab"
            type="button"
            id={`tab-${key}`}
            aria-selected={tab === key}
            aria-controls="auth-panel"
            onClick={() => switchTab(key)}
            className={`h-11 rounded-[6px] text-[15px] font-semibold transition-colors ${
              tab === key ? 'bg-surface text-ink shadow-card' : 'text-ink-muted hover:text-ink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {count > 0 && (
        <AlertBanner tone="info" title="Seus itens continuam salvos." className="mt-4">
          {reason === 'checkout' || reason === 'expired' ? 'Depois de entrar, você continua a compra de onde parou.' : null}
        </AlertBanner>
      )}

      <form id="auth-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
        {formError && <AlertBanner tone="error" title={formError} />}

        {tab === 'login' ? (
          <InputField
            ref={firstFieldRef}
            id="auth-identifier"
            label="E-mail"
            type="text"
            inputMode="email"
            autoComplete="username"
            value={identifier}
            onChange={(e) => {
              setIdentifier(e.target.value);
              clearError('identifier');
            }}
            error={errors.identifier}
            hint="Também aceita seu nome de usuário."
            data-autofocus
          />
        ) : (
          <>
            <InputField
              ref={firstFieldRef}
              id="auth-name"
              label="Nome"
              autoComplete="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearError('name');
              }}
              error={errors.name}
              data-autofocus
            />
            <InputField
              id="auth-email"
              label="E-mail"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearError('email');
              }}
              onBlur={() => email && !EMAIL_RE.test(email.trim()) && setErrors((e) => ({ ...e, email: 'Digite um e-mail válido. Ex.: nome@email.com' }))}
              error={errors.email}
            />
          </>
        )}

        <InputField
          id="auth-password"
          label="Senha"
          type="password"
          autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            clearError('password');
          }}
          error={errors.password}
          hint={tab === 'register' ? 'Mínimo de 8 caracteres.' : undefined}
        />

        <Button type="submit" fullWidth loading={submitting} loadingText={tab === 'login' ? 'Entrando…' : 'Criando conta…'}>
          {tab === 'login' ? 'Entrar' : 'Criar conta'}
        </Button>

        <p className="text-center text-sm text-ink-muted">
          {tab === 'login' ? 'Ainda não tem conta? ' : 'Já tem conta? '}
          <button
            type="button"
            className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-2 hover:underline"
            onClick={() => switchTab(tab === 'login' ? 'register' : 'login')}
          >
            {tab === 'login' ? 'Criar conta' : 'Entrar'}
          </button>
        </p>
      </form>
    </Modal>
  );
}

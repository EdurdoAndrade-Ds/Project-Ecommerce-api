import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="page-container py-16 text-center">
      <h1 className="text-[28px] font-semibold">Página não encontrada.</h1>
      <p className="mt-2 text-ink-muted">O endereço pode estar incorreto.</p>
      <Link to="/" className="btn btn-primary btn-md mt-6">
        Ir para o catálogo
      </Link>
    </div>
  );
}

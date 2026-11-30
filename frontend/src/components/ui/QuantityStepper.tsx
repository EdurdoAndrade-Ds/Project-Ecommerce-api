import { Minus, Plus } from 'lucide-react';

interface Props {
  value: number;
  max: number;
  onChange: (v: number) => void;
  label: string;
}

/** Ajuste de quantidade com alvos de 44px. O "−" no 1 vira remoção (tratada pelo pai). */
export function QuantityStepper({ value, max, onChange, label }: Props) {
  return (
    <div className="inline-flex h-11 items-center rounded-control border border-line-strong bg-surface" role="group" aria-label={label}>
      <button
        type="button"
        className="flex h-11 w-11 items-center justify-center rounded-l-control text-ink-muted hover:bg-slate-100 hover:text-ink disabled:text-slate-300"
        onClick={() => onChange(value - 1)}
        aria-label={value <= 1 ? 'Remover item' : 'Diminuir quantidade'}
      >
        <Minus size={16} />
      </button>
      <span className="price w-8 text-center text-[15px] font-semibold" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className="flex h-11 w-11 items-center justify-center rounded-r-control text-ink-muted hover:bg-slate-100 hover:text-ink disabled:cursor-not-allowed disabled:text-slate-300"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={value >= max ? 'Quantidade máxima em estoque' : 'Aumentar quantidade'}
      >
        <Plus size={16} />
      </button>
    </div>
  );
}

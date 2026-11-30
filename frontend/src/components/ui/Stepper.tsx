import { Check } from 'lucide-react';

interface Step {
  label: string;
}

/** Indicador de etapas. Etapa atual com aria-current="step". */
export function Stepper({ steps, current }: { steps: Step[]; current: number }) {
  return (
    <ol className="flex items-center gap-3" aria-label="Etapas da compra">
      {steps.map((s, idx) => {
        const n = idx + 1;
        const done = n < current;
        const active = n === current;
        return (
          <li key={s.label} className="flex items-center gap-3" aria-current={active ? 'step' : undefined}>
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-pill text-sm font-semibold ${
                done ? 'bg-success text-white' : active ? 'bg-primary text-white' : 'border border-line-strong bg-surface text-ink-muted'
              }`}
            >
              {done ? <Check size={16} aria-hidden="true" /> : n}
            </span>
            <span className={`text-[15px] ${active ? 'font-semibold text-ink' : 'text-ink-muted'}`}>
              {s.label}
              <span className="sr-only">{done ? ' (concluída)' : active ? ' (etapa atual)' : ''}</span>
            </span>
            {idx < steps.length - 1 && <span className="mx-1 h-px w-10 bg-line-strong sm:w-16" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}

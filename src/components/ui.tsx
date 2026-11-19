import type { ReactNode } from 'react';

export function Card({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-3xl border border-sand-200 bg-white/70 p-5 shadow-[0_1px_2px_rgba(34,37,31,0.04)] ${className}`}
    >
      {children}
    </section>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-[11px] font-semibold tracking-[0.18em] text-ink-300 uppercase">{children}</p>
  );
}

export function Title({ children }: { children: ReactNode }) {
  return <h2 className="font-serif text-xl text-ink-900">{children}</h2>;
}

export function Button({
  children,
  onClick,
  variant = 'primary',
  disabled = false,
  type = 'button',
  className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  disabled?: boolean;
  type?: 'button' | 'submit';
  className?: string;
}) {
  const styles: Record<string, string> = {
    primary: 'bg-sage-600 text-sand-50 hover:bg-sage-700 active:bg-sage-700',
    secondary: 'border border-sand-300 bg-white/60 text-ink-700 hover:bg-white',
    ghost: 'text-ink-500 hover:bg-sand-100',
    danger: 'border border-clay-400/40 text-clay-500 hover:bg-clay-400/10',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`min-h-11 rounded-2xl px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Chip({
  children,
  active = false,
  onClick,
}: {
  children: ReactNode;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-9 rounded-full border px-3 py-1 text-xs transition ${
        active
          ? 'border-sage-400 bg-sage-100 text-sage-700'
          : 'border-sand-300 bg-white/50 text-ink-500 hover:bg-white'
      }`}
    >
      {children}
    </button>
  );
}

type ScaleProps = {
  legend: string;
  help?: string;
  labels: string[];
  value: number | null;
  onChange: (value: number | null) => void;
};

/**
 * Escala sem julgamento: ausente é permitido, tocar de novo desmarca.
 * `labels` descreve cada ponto; o índice é o valor (a menos de `offset`).
 */
export function Scale({ legend, help, labels, value, onChange, offset = 0 }: ScaleProps & { offset?: number }) {
  return (
    <fieldset className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <legend className="text-sm font-medium text-ink-700">{legend}</legend>
        {help ? <span className="text-[11px] text-ink-300">{help}</span> : null}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {labels.map((label, index) => {
          const option = index + offset;
          const active = value === option;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              title={label}
              onClick={() => onChange(active ? null : option)}
              className={`min-h-11 min-w-11 flex-1 rounded-xl border px-1 text-xs tabular-nums transition ${
                active
                  ? 'border-sage-500 bg-sage-600 text-sand-50'
                  : 'border-sand-200 bg-white/60 text-ink-500 hover:border-sand-300 hover:bg-white'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="py-8 text-center text-sm text-ink-300">{children}</p>;
}

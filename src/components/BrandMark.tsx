/** Mesma marca do ícone do app: um arco com um ponto. Usa a cor do texto no arco. */
export function BrandMark({ size = 24 }: { size?: number }) {
  return (
    <svg
      className="brand-mark"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M19 50V32a13 13 0 0 1 26 0v18"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="32" cy="41" r="2.8" fill="var(--blue)" />
    </svg>
  );
}

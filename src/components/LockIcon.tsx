/**
 * El candado de lo que es de Plus. Dibujo propio y no el emoji, que es amarillo
 * y sobre una ficha amarilla no se veía. Decorativo: quien lo usa dice "Plus"
 * con palabras.
 */
export default function LockIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
      <path
        d="M5 7V5a3 3 0 0 1 6 0v2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <rect x="2.5" y="7" width="11" height="8" rx="2" fill="currentColor" />
    </svg>
  );
}

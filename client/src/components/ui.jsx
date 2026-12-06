import { DrawnRule } from "./motion/Reveal";
// Peças visuais compartilhadas: um lugar só para botão, campo e ilustração.

const base =
  "group inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-4 text-sm font-semibold transition duration-150 ease-out active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60";

export const buttonClass = {
  primary: `${base} bg-navy-600 text-paper-50 shadow-[inset_0_-2px_0_rgb(0_0_0/18%)] hover:bg-navy-700`,
  accent: `${base} bg-berry-600 text-paper-50 shadow-[inset_0_-2px_0_rgb(0_0_0/18%)] hover:bg-berry-700`,
  secondary: `${base} border border-ink-900/15 bg-paper-50 text-ink-900 hover:border-ink-900/30 hover:bg-paper-100`,
  ghost: `${base} text-ink-700 hover:bg-paper-100 hover:text-ink-900`,
  danger: `${base} bg-danger-500 text-paper-50 hover:bg-danger-600`,
};

export const fieldClass =
  "w-full rounded-lg border border-ink-900/15 bg-paper-50 px-3.5 py-2.5 text-base text-ink-900 transition duration-150 ease-out placeholder:text-ink-400 hover:border-ink-900/30 focus:border-berry-600 focus:outline-none focus:ring-3 focus:ring-berry-600/15 sm:text-sm";

export const labelClass = "text-sm font-semibold text-ink-900";

// Rótulo de seção no estilo de revista: slab itálico com fio até o fim.
export function SectionRule({ children, className = "" }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span className="font-display text-base italic text-berry-600">
        {children}
      </span>
      <DrawnRule className="h-px flex-1 bg-ink-900/12" delay={0.1} />
    </div>
  );
}

// Ilustrações 3D da coleção Thiings (thiings.co), servidas de /thiings.
// `eager` só para a ilustração acima da dobra (pode ser o LCP no desktop).
export function Thiing({ name, className = "size-24", eager = false }) {
  return (
    <img
      src={`/thiings/${name}.webp`}
      alt=""
      aria-hidden="true"
      width="160"
      height="160"
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`object-contain select-none ${className}`}
      draggable="false"
    />
  );
}

export function Logo({ className = "h-8 w-auto", title = "Lbook" }) {
  return (
    <img
      src="/lbook-logo.svg"
      alt={title}
      width="490"
      height="145"
      className={className}
    />
  );
}

export function Footer() {
  return (
    <footer className="mx-auto mt-16 w-full max-w-7xl px-4 pb-8 sm:px-6 print:hidden">
      <div className="flex flex-col items-center gap-1 border-t border-ink-900/10 pt-6 text-center text-xs text-ink-500 sm:flex-row sm:justify-between sm:text-left">
        <p>
          Criado por{" "}
          <a
            href="https://www.instagram.com/lunik.labs/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center font-semibold text-ink-700 underline decoration-ink-900/20 underline-offset-4 hover:text-berry-600 hover:decoration-berry-600"
          >
            @lunik.labs
          </a>
        </p>
        <p>
          Ilustrações:{" "}
          <a
            href="https://www.thiings.co/things"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center underline decoration-ink-900/20 underline-offset-4 hover:text-berry-600"
          >
            Thiings
          </a>
        </p>
      </div>
    </footer>
  );
}

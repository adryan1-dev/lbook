import { useState } from "react";
import { m, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { spring, useCompact, useFinePointer } from "../lib/motion";

/** Sem foto: uma capa tipográfica, composta como a folha de rosto. */
export function TypeCover({ title, author, size = "sm" }) {
  const big = size === "lg";
  return (
    <div className="flex size-full flex-col justify-between bg-sand-200 p-[9%] pl-[16%] text-left">
      <span aria-hidden="true" className="h-0.5 w-6 bg-berry-600" />
      <span
        className={`font-display font-semibold text-ink-900 ${
          big ? "line-clamp-5 text-2xl/tight" : "line-clamp-4 text-base/tight sm:text-lg/tight"
        }`}
      >
        {title}
      </span>
      <span
        className={`line-clamp-2 font-display italic text-ink-700 ${big ? "text-sm" : "text-xs"}`}
      >
        {author}
      </span>
    </div>
  );
}

/** A foto entra com fade e foco sobre um brilho de papel enquanto carrega. */
function CoverImage({ src, alt, eager }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <>
      {!loaded ? <span aria-hidden="true" className="lb-shimmer absolute inset-0" /> : null}
      <m.img
        src={src}
        alt={alt}
        width={400}
        height={600}
        loading={eager ? "eager" : "lazy"}
        fetchpriority={eager ? "high" : "auto"}
        decoding="async"
        ref={(node) => {
          if (node?.complete && node.naturalWidth > 0 && !loaded) {
            setLoaded(true);
          }
        }}
        onLoad={() => setLoaded(true)}
        initial={false}
        animate={loaded ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: "blur(8px)", scale: 1.04 }}
        transition={{ duration: 0.5, ease: [0.165, 0.84, 0.44, 1] }}
        className="size-full object-cover"
      />
    </>
  );
}

const COVER_RADIUS = {
  borderTopLeftRadius: 3,
  borderBottomLeftRadius: 3,
  borderTopRightRadius: 8,
  borderBottomRightRadius: 8,
};

/**
 * A capa de uma Leitura. `layoutId` liga a capa do card à capa do detalhe:
 * abrir a Leitura faz o livro voar da estante para a página.
 */
export function BookCover({ reading, eager = false, shared = true, ribbon = false, className = "" }) {
  const compact = useCompact();
  return (
    <m.div
      layoutId={shared && !compact ? `cover-${reading.id}` : undefined}
      transition={spring.cover}
      style={COVER_RADIUS}
      className={`relative overflow-hidden bg-paper-200 shadow-cover after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_rgb(255_255_255/16%),inset_-1px_0_0_rgb(28_42_66/12%)] ${className}`}
    >
      <div className="aspect-2/3">
        {reading.coverUrl ? (
          <CoverImage src={reading.coverUrl} alt={`Capa de ${reading.title}`} eager={eager} />
        ) : (
          <TypeCover title={reading.title} author={reading.author} />
        )}
      </div>
      <div aria-hidden="true" className="lb-spine pointer-events-none absolute inset-y-0 left-0 w-1/5" />
      {ribbon ? (
        <m.span
          aria-hidden="true"
          className="lb-ribbon absolute -top-px right-[12%] origin-top"
          initial={{ scaleY: 0.2, rotate: -6 }}
          animate={{ scaleY: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 240, damping: 12, delay: 0.35 }}
        />
      ) : null}
    </m.div>
  );
}

/**
 * Inclinação que segue o ponteiro, com um brilho de papel por cima.
 * Só com mouse; no toque e com movimento reduzido fica parada.
 */
export function useTilt() {
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const enabled = fine && !reduce;
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const lift = useMotionValue(0);
  const rotateY = useSpring(useTransform(px, [0, 1], [-8, 8]), spring.snappy);
  const rotateX = useSpring(useTransform(py, [0, 1], [6, -6]), spring.snappy);
  const ySpring = useSpring(lift, spring.snappy);
  const y = useTransform(ySpring, [0, 1], [0, -6]);
  const sheenX = useTransform(px, [0, 1], ["0%", "100%"]);
  const sheenY = useTransform(py, [0, 1], ["0%", "100%"]);
  const sheen = useMotionTemplate`radial-gradient(120% 80% at ${sheenX} ${sheenY}, rgb(255 255 255 / 22%), transparent 55%)`;
  const sheenOpacity = useSpring(lift, spring.soft);

  const handlers = enabled
    ? {
        onPointerMove: (event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          px.set((event.clientX - rect.left) / rect.width);
          py.set((event.clientY - rect.top) / rect.height);
        },
        onPointerEnter: () => lift.set(1),
        onPointerLeave: () => {
          px.set(0.5);
          py.set(0.5);
          lift.set(0);
        },
      }
    : {};

  return {
    enabled,
    handlers,
    style: enabled
      ? { rotateX, rotateY, y, transformPerspective: 900 }
      : undefined,
    sheenStyle: enabled ? { background: sheen, opacity: sheenOpacity } : undefined,
  };
}

import { useEffect, useState } from "react";

// Tokens de movimento do Lbook: mola macia, nada de quique exagerado.
export const spring = {
  soft: { type: "spring", stiffness: 260, damping: 30, mass: 0.9 },
  snappy: { type: "spring", stiffness: 380, damping: 32 },
  cover: { type: "spring", stiffness: 300, damping: 34, mass: 0.9 },
};

export const easeOutQuart = [0.165, 0.84, 0.44, 1];

export const fade = { duration: 0.18, ease: easeOutQuart };

/** Atraso escalonado com teto: estantes longas não esperam meio minuto. */
export function staggerDelay(index, step = 0.04, cap = 12) {
  return Math.min(index, cap) * step;
}

/** Entrada editorial: sobe, ganha opacidade e foco. */
export const rise = {
  hidden: { opacity: 0, y: 16, filter: "blur(6px)" },
  show: (index = 0) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { ...spring.soft, delay: staggerDelay(index) },
  }),
};

export const inViewOnce = { once: true, amount: 0.2 };

const COMPACT_QUERY = "(max-width: 639px)";

export function useCompact() {
  const [compact, setCompact] = useState(
    () => window.matchMedia(COMPACT_QUERY).matches,
  );

  useEffect(() => {
    const media = window.matchMedia(COMPACT_QUERY);
    const onChange = () => setCompact(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return compact;
}

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

export function useFinePointer() {
  const [fine] = useState(() => window.matchMedia(FINE_POINTER_QUERY).matches);
  return fine;
}

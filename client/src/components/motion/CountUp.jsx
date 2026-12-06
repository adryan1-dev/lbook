import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "motion/react";
import { easeOutQuart } from "../../lib/motion";

/**
 * Conta até o valor (inteiro ou com uma casa). Anima a partir do valor anterior,
 * então trocar de 7 para 8 é um passo, não uma recontagem do zero.
 */
function CountUp({ value, decimals = 0, duration = 0.7, className }) {
  const ref = useRef(null);
  const previous = useRef(0);
  const reduce = useReducedMotion();
  const target = Number(value);

  useEffect(() => {
    const node = ref.current;
    if (!node || Number.isNaN(target)) {
      return undefined;
    }
    const from = previous.current;
    previous.current = target;
    if (reduce || from === target) {
      node.textContent = target.toFixed(decimals);
      return undefined;
    }
    const controls = animate(from, target, {
      duration,
      ease: easeOutQuart,
      onUpdate: (latest) => {
        node.textContent = latest.toFixed(decimals);
      },
    });
    return () => controls.stop();
  }, [target, decimals, duration, reduce]);

  if (value === null || value === undefined || Number.isNaN(target)) {
    return <span className={className}>—</span>;
  }

  return (
    <span ref={ref} className={className}>
      {target.toFixed(decimals)}
    </span>
  );
}

export default CountUp;

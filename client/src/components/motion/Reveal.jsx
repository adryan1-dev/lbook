import { AnimatePresence, m } from "motion/react";
import { inViewOnce, spring, staggerDelay } from "../../lib/motion";

/** Entra quando chega à tela, uma vez só. */
export function Reveal({ as = "div", index = 0, delay = 0, y = 14, className, children, ...rest }) {
  const Tag = m[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={inViewOnce}
      transition={{ ...spring.soft, delay: delay + staggerDelay(index) }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/** Um fio que se desenha da esquerda para a direita. */
export function DrawnRule({ className = "h-px bg-ink-900/12", delay = 0 }) {
  return (
    <m.span
      aria-hidden="true"
      className={`block origin-left ${className}`}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={inViewOnce}
      transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1], delay }}
    />
  );
}

/** Altura animada para campos que aparecem e somem num formulário com gap. */
export function Collapse({ show, gap = "1.25rem", children, className = "" }) {
  return (
    <AnimatedPresence show={show}>
      <m.div
        className={`-mx-1 overflow-hidden px-1 ${className}`}
        initial={{ height: 0, opacity: 0, marginTop: `-${gap}` }}
        animate={{ height: "auto", opacity: 1, marginTop: 0 }}
        exit={{ height: 0, opacity: 0, marginTop: `-${gap}` }}
        transition={spring.snappy}
      >
        {children}
      </m.div>
    </AnimatedPresence>
  );
}


function AnimatedPresence({ show, children }) {
  return <AnimatePresence initial={false}>{show ? children : null}</AnimatePresence>;
}

import { m } from "motion/react";
import { spring } from "../../lib/motion";

/** Título que sobe palavra por palavra, cada uma por trás de uma máscara. */
function SplitTitle({ text, as = "h1", className = "", delay = 0 }) {
  const Tag = m[as];
  const words = String(text).split(" ");

  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          aria-hidden="true"
          className="inline-block overflow-hidden pb-[0.08em] align-bottom"
        >
          <m.span
            className="inline-block"
            initial={{ y: "105%" }}
            animate={{ y: 0 }}
            transition={{ ...spring.soft, delay: delay + index * 0.07 }}
          >
            {word}
            {index < words.length - 1 ? " " : null}
          </m.span>
        </span>
      ))}
    </Tag>
  );
}

export default SplitTitle;

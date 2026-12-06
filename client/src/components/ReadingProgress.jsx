import { m } from "motion/react";
import { progressPercent } from "../lib/readings";
import { easeOutQuart } from "../lib/motion";

function ReadingProgress({ currentPage, totalPages, compact = false }) {
  const percent = progressPercent(currentPage, totalPages);

  if (percent === null) {
    return null;
  }

  return (
    <div className={compact ? "mt-2" : "mt-3"}>
      <div className="flex items-baseline justify-between gap-2 text-xs text-ink-500">
        <span className="tabular-nums">
          p. {currentPage} de {totalPages}
        </span>
        <span className="font-display text-[0.8125rem] font-semibold tabular-nums text-berry-600">
          {percent}%
        </span>
      </div>
      <div
        className={`mt-1 overflow-hidden rounded-full bg-ink-900/8 ${compact ? "h-1" : "h-1.5"}`}
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Progresso da leitura: ${percent}%`}
      >
        <m.div
          className="h-full origin-left rounded-full bg-berry-600 transition-[width] duration-500 ease-out-quart"
          style={{ width: `${percent}%` }}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: easeOutQuart, delay: 0.1 }}
        />
      </div>
    </div>
  );
}

export default ReadingProgress;

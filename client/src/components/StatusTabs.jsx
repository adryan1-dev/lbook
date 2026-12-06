import { useId } from "react";
import { LayoutGroup, m } from "motion/react";
import { READING_STATUSES } from "../lib/readings";
import { spring } from "../lib/motion";
import CountUp from "./motion/CountUp";

/** Minha biblioteca = o que já está na conta; Quero comprar fica na aba própria. */
const FILTERS = [
  { value: "all", label: "Minha biblioteca" },
  ...READING_STATUSES.filter((status) => status.value !== "biblioteca"),
];

function StatusTabs({ active, counts, onChange }) {
  const group = useId();
  return (
    <LayoutGroup id={group}>
    <div
      role="tablist"
      aria-label="Filtrar por status"
      className="-mx-4 flex gap-5 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0"
    >
      {FILTERS.map((filter) => {
        const selected = active === filter.value;
        const count = counts[filter.value] ?? 0;

        return (
          <button
            key={filter.value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(filter.value)}
            className={`relative inline-flex min-h-11 shrink-0 items-center whitespace-nowrap text-[0.9375rem] font-semibold transition-colors duration-200 ease-out ${
              selected ? "text-ink-900" : "text-ink-500 hover:text-ink-900"
            }`}
          >
            {filter.label}
            <sup
              className={`ml-0.5 -translate-y-0.5 font-display text-xs tabular-nums ${
                selected ? "text-berry-600" : "text-ink-400"
              }`}
            >
              <CountUp value={count} duration={0.6} />
            </sup>
            {selected ? (
              <m.span
                layoutId="tab-underline"
                transition={spring.snappy}
                className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-berry-600"
              />
            ) : null}
          </button>
        );
      })}
    </div>
    </LayoutGroup>
  );
}

export default StatusTabs;

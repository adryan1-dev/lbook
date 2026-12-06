import { useRef, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { spring } from "../lib/motion";
import { averageOf, labelOfStatus, statusAllowsRatings } from "../lib/readings";
import { ChevronLeft, ChevronRight, Star } from "./icons";

const SLIDE = {
  enter: (direction) => ({ opacity: 0, x: direction * 24 }),
  center: { opacity: 1, x: 0, transition: spring.snappy },
  exit: (direction) => ({ opacity: 0, x: direction * -24, transition: { duration: 0.16 } }),
};

function PinPeek({ cluster, index, onIndexChange, onOpenReading }) {
  const touchX = useRef(null);
  // Lado para onde o carrossel anda: a próxima capa chega pela direita.
  const [direction, setDirection] = useState(1);
  const reading = cluster.readings[index];
  if (!reading) {
    return null;
  }

  const total = cluster.readings.length;
  const hasCarousel = total > 1;
  const next = hasCarousel
    ? cluster.readings[(index + 1) % total]
    : null;
  const average =
    statusAllowsRatings(reading.status) && averageOf(reading.ratings);

  const go = (delta) => {
    setDirection(delta);
    onIndexChange((index + delta + total) % total);
  };

  return (
    <div
      className="w-[272px] text-left"
      onTouchStart={(event) => {
        touchX.current = event.changedTouches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        if (touchX.current == null || !hasCarousel) {
          return;
        }
        const delta = (event.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
        if (delta > 40) {
          go(-1);
        } else if (delta < -40) {
          go(1);
        }
      }}
    >
      <p className="font-display text-sm italic text-berry-600">
        {cluster.name}
      </p>

      <div className="relative mt-2">
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
        <m.div
          key={reading.id}
          custom={direction}
          variants={SLIDE}
          initial="enter"
          animate="center"
          exit="exit"
        >
        <button
          type="button"
          onClick={() => onOpenReading(reading)}
          className="group flex w-full gap-4 rounded-lg text-left"
        >
          <span className="relative ml-1 shrink-0">
            {next ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 translate-x-2.5 rotate-6 overflow-hidden rounded-l-[2px] rounded-r-[5px] bg-sand-200 shadow-cover"
              >
                {next.coverUrl ? (
                  <img src={next.coverUrl} alt="" className="size-full object-cover opacity-80" />
                ) : null}
              </span>
            ) : null}
            {reading.coverUrl ? (
              <img
                src={reading.coverUrl}
                alt=""
                className="relative h-24 w-16 rounded-l-[2px] rounded-r-[5px] object-cover shadow-cover transition-transform duration-200 ease-out group-hover:-translate-y-0.5"
              />
            ) : (
              <span className="relative flex h-24 w-16 items-end rounded-l-[2px] rounded-r-[5px] bg-sand-200 p-1.5 font-display text-[0.625rem]/tight font-semibold text-ink-900 shadow-cover">
                <span className="line-clamp-4">{reading.title}</span>
              </span>
            )}
            {average ? (
              <span className="absolute -bottom-1.5 -left-1.5 flex items-center gap-0.5 rounded-md bg-paper-50 px-1.5 py-0.5 font-display text-xs font-semibold tabular-nums text-ink-900 shadow-cover">
                {average}
                <Star filled className="size-3 text-sun-400" />
                <span className="sr-only">Média da leitura</span>
              </span>
            ) : null}
          </span>

          <span className="min-w-0 flex-1 py-0.5">
            <span className="line-clamp-2 font-display text-lg/tight font-semibold text-ink-900 decoration-berry-600/40 underline-offset-4 group-hover:underline">
              {reading.title}
            </span>
            <span className="mt-0.5 block truncate text-sm text-ink-500">
              {reading.author}
            </span>
            <span className="mt-1.5 block text-xs font-semibold text-berry-600">
              {labelOfStatus(reading.status)}
            </span>
          </span>
        </button>
        </m.div>
        </AnimatePresence>
      </div>

      {hasCarousel ? (
        <div className="mt-3 flex items-center justify-between border-t border-ink-900/10 pt-1">
          <button
            type="button"
            onClick={() => go(-1)}
            className="flex size-11 items-center justify-center rounded-lg text-ink-700 hover:bg-paper-100"
          >
            <ChevronLeft className="size-4" />
            <span className="sr-only">Leitura anterior</span>
          </button>
          <p className="font-display text-sm tabular-nums text-ink-500">
            {index + 1}/{total}
          </p>
          <button
            type="button"
            onClick={() => go(1)}
            className="flex size-11 items-center justify-center rounded-lg text-ink-700 hover:bg-paper-100"
          >
            <ChevronRight className="size-4" />
            <span className="sr-only">Próxima leitura</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}

export default PinPeek;

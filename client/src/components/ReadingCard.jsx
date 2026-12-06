import { m } from "motion/react";
import {
  averageOf,
  formatFinishedAt,
  labelOfStatus,
  statusShowsProgress,
} from "../lib/readings";
import { BookCover, useTilt } from "./Cover";
import ReadingProgress from "./ReadingProgress";
import { Star } from "./icons";

export { TypeCover } from "./Cover";

function ReadingCard({ reading, showStatusBadge = false, eager = false, onOpen }) {
  const average = averageOf(reading.ratings);
  const showProgress = statusShowsProgress(reading.status);
  const tilt = useTilt();

  return (
    <m.article
      className="group relative"
      whileTap={{ scale: 0.98 }}
      {...tilt.handlers}
    >
      <m.div style={tilt.style} className="relative">
        <BookCover
          reading={reading}
          eager={eager}
          ribbon={reading.status === "lendo"}
          className="transition-shadow duration-300 group-hover:shadow-[0_1px_1px_rgb(28_42_66/12%),14px_24px_30px_-16px_rgb(28_42_66/55%)]"
        />
        {tilt.sheenStyle ? (
          <m.span
            aria-hidden="true"
            style={tilt.sheenStyle}
            className="pointer-events-none absolute inset-0 rounded-l-[3px] rounded-r-(--radius-book) mix-blend-soft-light"
          />
        ) : null}
      </m.div>

      <div className="mt-3.5">
        {showStatusBadge ? (
          <p className="mb-1 font-display text-[0.8125rem] italic text-berry-600">
            {labelOfStatus(reading.status)}
          </p>
        ) : null}
        <h3 className="line-clamp-2 font-display text-base/snug font-semibold text-ink-900">
          <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 ease-out-quart group-hover:bg-[length:100%_1px]">
            {reading.title}
          </span>
        </h3>
        <p className="mt-0.5 line-clamp-1 text-[0.8125rem] text-ink-500">
          {reading.author}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-500">
          <span className="inline-flex items-center gap-1 font-semibold text-ink-700">
            <Star filled className="size-3.5 text-sun-400" />
            <span className="tabular-nums">{average ?? "—"}</span>
            <span className="sr-only">
              {average ? "de média" : "sem média: faltam notas"}
            </span>
          </span>
          {reading.status === "lido" && reading.finishedAt ? (
            <span>
              Lido em{" "}
              <time dateTime={reading.finishedAt}>
                {formatFinishedAt(reading.finishedAt)}
              </time>
            </span>
          ) : null}
        </div>
        {showProgress ? (
          <ReadingProgress
            currentPage={reading.currentPage}
            totalPages={reading.totalPages}
            compact
          />
        ) : null}
      </div>

      <button
        type="button"
        onClick={() => onOpen(reading)}
        className="absolute -inset-1.5 rounded-lg"
      >
        <span className="sr-only">Abrir {reading.title}</span>
      </button>
    </m.article>
  );
}

export default ReadingCard;

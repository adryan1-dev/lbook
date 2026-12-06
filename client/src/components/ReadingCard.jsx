import {
  averageOf,
  formatFinishedAt,
  labelOfStatus,
  statusShowsProgress,
} from "../lib/readings";
import ReadingProgress from "./ReadingProgress";
import { Star } from "./icons";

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

function ReadingCard({ reading, showStatusBadge = false, eager = false, onOpen }) {
  const average = averageOf(reading.ratings);
  const showProgress = statusShowsProgress(reading.status);

  return (
    <article className="group relative [perspective:900px]">
      <div className="lb-cover relative overflow-hidden rounded-l-[3px] rounded-r-(--radius-book) bg-paper-200 shadow-cover">
        <div className="aspect-2/3">
          {reading.coverUrl ? (
            <img
              src={reading.coverUrl}
              alt={`Capa de ${reading.title}`}
              width={400}
              height={600}
              loading={eager ? "eager" : "lazy"}
              fetchPriority={eager ? "high" : "auto"}
              decoding="async"
              className="size-full object-cover"
            />
          ) : (
            <TypeCover title={reading.title} author={reading.author} />
          )}
        </div>

        <div
          aria-hidden="true"
          className="lb-spine pointer-events-none absolute inset-y-0 left-0 w-1/5"
        />

        {reading.status === "lendo" ? (
          <span aria-hidden="true" className="lb-ribbon absolute -top-px right-3" />
        ) : null}
      </div>

      <div className="mt-3.5">
        {showStatusBadge ? (
          <p className="mb-1 font-display text-[0.8125rem] italic text-berry-600">
            {labelOfStatus(reading.status)}
          </p>
        ) : null}
        <h3 className="line-clamp-2 font-display text-base/snug font-semibold text-ink-900 decoration-berry-600/40 underline-offset-4 group-hover:underline">
          {reading.title}
        </h3>
        <p className="mt-0.5 line-clamp-1 text-[0.8125rem] text-ink-500">
          {reading.author}
        </p>
        <div className="mt-2 flex items-center gap-3 text-xs text-ink-500">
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
    </article>
  );
}

export default ReadingCard;

import { useId, useState } from "react";
import {
  RATING_CATEGORIES,
  READING_STATUSES,
  averageOf,
  formatFinishedAt,
  labelOfStatus,
  statusAllowsRatings,
  statusShowsProgress,
} from "../lib/readings";
import Modal from "./Modal";
import ReadingProgress from "./ReadingProgress";
import { TypeCover } from "./ReadingCard";
import { Close, Pencil, Star, Trash } from "./icons";
import { buttonClass, fieldClass, SectionRule } from "./ui";

function RatingRow({ label, value }) {
  return (
    <li className="flex items-center gap-3 border-b border-ink-900/10 py-2.5 last:border-b-0">
      <span className="flex-1 text-[0.9375rem] text-ink-700">{label}</span>
      <span
        className="flex items-center gap-0.5"
        role="img"
        aria-label={`${value} de 5`}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            filled={star <= value}
            className={`size-4 ${star <= value ? "text-sun-400" : "text-ink-900/12"}`}
          />
        ))}
      </span>
      <span
        aria-hidden="true"
        className="w-4 text-right font-display text-sm font-semibold tabular-nums text-ink-900"
      >
        {value || "–"}
      </span>
    </li>
  );
}

function ReadingDetailModal({
  reading,
  onEdit,
  onDelete,
  onStatusChange,
  onClose,
}) {
  const titleId = useId();
  const average = averageOf(reading.ratings);
  const showRatings = statusAllowsRatings(reading.status);
  const showProgress = statusShowsProgress(reading.status);
  const [savingStatus, setSavingStatus] = useState(false);
  const [statusError, setStatusError] = useState("");

  const handleStatusChange = async (event) => {
    const nextStatus = event.target.value;
    if (nextStatus === reading.status) {
      return;
    }

    setSavingStatus(true);
    setStatusError("");
    try {
      await onStatusChange(reading, nextStatus);
    } catch (error) {
      setStatusError(error.message);
    } finally {
      setSavingStatus(false);
    }
  };

  return (
    <Modal
      labelledBy={titleId}
      onClose={onClose}
      panelClassName="sm:max-w-2xl p-5 pt-3 sm:p-8"
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute top-2 right-2 z-10 flex size-11 items-center justify-center rounded-lg text-ink-500 transition duration-150 ease-out hover:bg-paper-100 hover:text-ink-900 sm:top-3 sm:right-3"
      >
        <Close className="size-5" />
        <span className="sr-only">Fechar</span>
      </button>

      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start sm:gap-8">
        <div className="w-36 shrink-0 sm:w-44">
          <div className="relative overflow-hidden rounded-l-[3px] rounded-r-(--radius-book) bg-paper-100 shadow-cover">
            <div className="aspect-2/3">
              {reading.coverUrl ? (
                <img
                  src={reading.coverUrl}
                  alt={`Capa de ${reading.title}`}
                  width={400}
                  height={600}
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
              <span aria-hidden="true" className="lb-ribbon absolute -top-px right-4" />
            ) : null}
          </div>
        </div>

        <div className="min-w-0 flex-1 text-center sm:pr-8 sm:text-left">
          <p className="font-display text-sm italic text-berry-600">
            {labelOfStatus(reading.status)}
          </p>
          <h2
            id={titleId}
            className="mt-1 font-display text-3xl/tight font-semibold text-balance text-ink-900 sm:text-4xl/tight"
          >
            {reading.title}
          </h2>
          <p className="mt-1.5 font-display text-lg italic text-ink-700">
            {reading.author}
          </p>
          {reading.status === "lido" && reading.finishedAt ? (
            <p className="mt-2 text-sm text-ink-500">
              Terminei em{" "}
              <time dateTime={reading.finishedAt}>
                {formatFinishedAt(reading.finishedAt)}
              </time>
            </p>
          ) : null}

          {showRatings ? (
            <p className="mt-5 flex items-baseline justify-center gap-2 sm:justify-start">
              <span className="font-display text-5xl/none font-semibold tabular-nums text-ink-900">
                {average ?? "—"}
              </span>
              <span className="text-sm text-ink-500">
                {average ? "Média da leitura" : "Média da leitura: faltam notas"}
              </span>
            </p>
          ) : null}

          <label className="mx-auto mt-5 flex max-w-xs flex-col gap-1.5 text-left sm:mx-0">
            <span className="text-sm font-semibold text-ink-900">Status</span>
            <select
              value={reading.status}
              onChange={handleStatusChange}
              disabled={savingStatus}
              className={fieldClass}
            >
              {READING_STATUSES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
            {savingStatus ? (
              <span className="text-xs text-ink-500">Salvando status…</span>
            ) : null}
            {statusError ? (
              <span role="alert" className="text-xs text-danger-600">
                {statusError}
              </span>
            ) : null}
          </label>
        </div>
      </div>

      {showProgress ? (
        <section className="mt-8">
          <SectionRule>Progresso</SectionRule>
          {reading.totalPages > 0 ? (
            <ReadingProgress
              currentPage={reading.currentPage}
              totalPages={reading.totalPages}
            />
          ) : (
            <p className="mt-3 text-sm text-ink-500">
              Edite a leitura para informar página atual e total.
            </p>
          )}
        </section>
      ) : null}

      <section className="mt-8">
        <SectionRule>Notas</SectionRule>
        {showRatings ? (
          <ul className="mt-1">
            {RATING_CATEGORIES.map((category) => (
              <RatingRow
                key={category.key}
                label={category.label}
                value={reading.ratings[category.key]}
              />
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-ink-500">
            Notas aparecem quando o status for Lendo ou Lido.
          </p>
        )}
      </section>

      <section className="mt-8">
        <SectionRule>Resenha</SectionRule>
        {reading.review ? (
          <p className="mt-3 font-display text-lg/relaxed whitespace-pre-line text-ink-900 first-letter:float-left first-letter:mt-1 first-letter:mr-2 first-letter:font-display first-letter:text-5xl/[0.8] first-letter:font-semibold first-letter:text-berry-600">
            {reading.review}
          </p>
        ) : (
          <p className="mt-3 font-display text-lg italic text-ink-500">
            Você ainda não escreveu sobre esta leitura.
          </p>
        )}
      </section>

      <div className="mt-10 flex flex-col-reverse gap-2 border-t border-ink-900/10 pt-5 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={() => onDelete(reading)}
          className={`${buttonClass.ghost} text-danger-600 hover:bg-danger-500/8 hover:text-danger-600`}
        >
          <Trash className="size-4" />
          Excluir
        </button>
        <button
          type="button"
          onClick={() => onEdit(reading)}
          className={buttonClass.primary}
        >
          <Pencil className="size-4" />
          Editar leitura
        </button>
      </div>
    </Modal>
  );
}

export default ReadingDetailModal;

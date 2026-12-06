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
import { m } from "motion/react";
import { BookCover } from "./Cover";
import CountUp from "./motion/CountUp";
import { Reveal } from "./motion/Reveal";
import { rise } from "../lib/motion";
import { Close, Pencil, Star, Trash } from "./icons";
import { buttonClass, fieldClass, SectionRule } from "./ui";

function RatingRow({ label, value, index }) {
  return (
    <Reveal as="li" index={index} className="flex items-center gap-3 border-b border-ink-900/10 py-2.5 last:border-b-0">
      <span className="flex-1 text-[0.9375rem] text-ink-700">{label}</span>
      <span
        className="flex items-center gap-0.5"
        role="img"
        aria-label={`${value} de 5`}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <m.span
            key={star}
            className="inline-flex"
            initial={{ scale: 0.4, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 420, damping: 18, delay: 0.15 + index * 0.05 + star * 0.04 }}
          >
            <Star
              filled={star <= value}
              className={`size-4 ${star <= value ? "text-sun-400" : "text-ink-900/12"}`}
            />
          </m.span>
        ))}
      </span>
      <span
        aria-hidden="true"
        className="w-4 text-right font-display text-sm font-semibold tabular-nums text-ink-900"
      >
        {value || "–"}
      </span>
    </Reveal>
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
      desktopMotion="fade"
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
        <div className="relative z-10 w-36 shrink-0 sm:w-44">
          <BookCover reading={reading} eager ribbon={reading.status === "lendo"} />
        </div>

        <m.div
          className="min-w-0 flex-1 text-center sm:pr-8 sm:text-left"
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.12 } } }}
        >
          <m.p variants={rise} className="font-display text-sm italic text-berry-600">
            {labelOfStatus(reading.status)}
          </m.p>
          <m.h2
            variants={rise}
            id={titleId}
            className="mt-1 font-display text-3xl/tight font-semibold text-balance text-ink-900 sm:text-4xl/tight"
          >
            {reading.title}
          </m.h2>
          <m.p variants={rise} className="mt-1.5 font-display text-lg italic text-ink-700">
            {reading.author}
          </m.p>
          {reading.status === "lido" && reading.finishedAt ? (
            <m.p variants={rise} className="mt-2 text-sm text-ink-500">
              Terminei em{" "}
              <time dateTime={reading.finishedAt}>
                {formatFinishedAt(reading.finishedAt)}
              </time>
            </m.p>
          ) : null}

          {showRatings ? (
            <m.p variants={rise} className="mt-5 flex items-baseline justify-center gap-2 sm:justify-start">
              <CountUp
                value={average}
                decimals={1}
                duration={0.9}
                className="font-display text-5xl/none font-semibold tabular-nums text-ink-900"
              />
              <span className="text-sm text-ink-500">
                {average ? "Média da leitura" : "Média da leitura: faltam notas"}
              </span>
            </m.p>
          ) : null}

          <m.label variants={rise} className="mx-auto mt-5 flex max-w-xs flex-col gap-1.5 text-left sm:mx-0">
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
          </m.label>
        </m.div>
      </div>

      {showProgress ? (
        <Reveal as="section" className="mt-8">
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
        </Reveal>
      ) : null}

      <Reveal as="section" className="mt-8">
        <SectionRule>Notas</SectionRule>
        {showRatings ? (
          <ul className="mt-1">
            {RATING_CATEGORIES.map((category) => (
              <RatingRow
                key={category.key}
                index={RATING_CATEGORIES.indexOf(category)}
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
      </Reveal>

      <Reveal as="section" className="mt-8">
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
      </Reveal>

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

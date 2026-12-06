import { useEffect, useId, useRef, useState } from "react";
import {
  DEFAULT_STATUS,
  RATING_CATEGORIES,
  READING_STATUSES,
  averageOf,
  emptyRatings,
  progressPercent,
  statusAllowsRatings,
  statusShowsProgress,
  todayIso,
} from "../lib/readings";
import { COUNTRIES } from "../lib/countries";
import { AnimatePresence } from "motion/react";
import ConfirmDialog from "./ConfirmDialog";
import CountUp from "./motion/CountUp";
import { Collapse } from "./motion/Reveal";
import Modal from "./Modal";
import ReadingProgress from "./ReadingProgress";
import StarRating from "./StarRating";
import { Close } from "./icons";
import { buttonClass, fieldClass as fieldClassName, SectionRule } from "./ui";

/** O estado do formulário mora aqui para digitar não redesenhar a estante. */
function ReadingFormModal({ reading, onSubmit, onClose }) {
  const titleId = useId();
  const isEditing = Boolean(reading);

  const [title, setTitle] = useState(reading?.title ?? "");
  const [author, setAuthor] = useState(reading?.author ?? "");
  const [review, setReview] = useState(reading?.review ?? "");
  const [status, setStatus] = useState(reading?.status ?? DEFAULT_STATUS);
  const [currentPage, setCurrentPage] = useState(
    String(reading?.currentPage ?? 0),
  );
  const [totalPages, setTotalPages] = useState(
    String(reading?.totalPages ?? 0),
  );
  const [ratings, setRatings] = useState(reading?.ratings ?? emptyRatings);
  const [cover, setCover] = useState(null);
  const [originCountry, setOriginCountry] = useState(
    reading?.originCountry ?? "",
  );
  const [finishedAt, setFinishedAt] = useState(reading?.finishedAt ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);
  const errorRef = useRef(null);

  const allowsRatings = statusAllowsRatings(status);
  const showsProgress = statusShowsProgress(status);
  const average = averageOf(ratings);
  const previewPercent = progressPercent(
    Number(currentPage) || 0,
    Number(totalPages) || 0,
  );

  const isDirty =
    title !== (reading?.title ?? "") ||
    author !== (reading?.author ?? "") ||
    review !== (reading?.review ?? "") ||
    status !== (reading?.status ?? DEFAULT_STATUS) ||
    Number(currentPage) !== (reading?.currentPage ?? 0) ||
    Number(totalPages) !== (reading?.totalPages ?? 0) ||
    originCountry !== (reading?.originCountry ?? "") ||
    finishedAt !== (reading?.finishedAt ?? "") ||
    cover !== null ||
    RATING_CATEGORIES.some((category) => {
      return ratings[category.key] !== (reading?.ratings?.[category.key] ?? 0);
    });

  useEffect(() => {
    if (error) {
      errorRef.current?.focus();
    }
  }, [error]);

  const handleRatingChange = (key, value) => {
    setRatings((current) => ({ ...current, [key]: value }));
  };

  const requestClose = () => {
    if (isDirty && !saving) {
      setConfirmingDiscard(true);
      return;
    }
    onClose();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    const parsedCurrent = Math.max(0, Math.floor(Number(currentPage) || 0));
    const parsedTotal = Math.max(0, Math.floor(Number(totalPages) || 0));

    if (showsProgress && parsedTotal > 0 && parsedCurrent > parsedTotal) {
      setError("A página atual não pode passar do total de páginas.");
      setSaving(false);
      return;
    }

    const payload = new FormData();
    payload.append("title", title.trim());
    payload.append("author", author.trim());
    payload.append("review", review.trim());
    payload.append("status", status);
    payload.append("origin_country", originCountry);
    payload.append(
      "finished_at",
      status === "lido" ? finishedAt : (reading?.finishedAt ?? ""),
    );
    payload.append("current_page", parsedCurrent);
    payload.append("total_pages", parsedTotal);
    for (const category of RATING_CATEGORIES) {
      payload.append(category.key, ratings[category.key]);
    }
    if (cover) {
      payload.append("image", cover);
    }

    try {
      await onSubmit(payload);
    } catch (submitError) {
      setError(submitError.message);
      setSaving(false);
    }
  };

  return (
    <>
      <Modal
        labelledBy={titleId}
        onClose={requestClose}
        panelClassName="sm:max-w-xl p-5 pt-3 sm:p-8"
      >
        <div className="flex items-start gap-4">
          <h2
            id={titleId}
            className="flex-1 font-display text-3xl/tight font-semibold text-ink-900"
          >
            {isEditing ? "Editar leitura" : "Adicionar à estante"}
          </h2>

          <button
            type="button"
            onClick={requestClose}
            className="-m-2 flex size-11 shrink-0 items-center justify-center rounded-lg text-ink-500 transition duration-150 ease-out hover:bg-paper-100 hover:text-ink-900"
          >
            <Close className="size-5" />
            <span className="sr-only">Fechar</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
          <SectionRule>A leitura</SectionRule>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-ink-900">Título</span>
            <input
              name="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
              autoComplete="off"
              className={fieldClassName}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-ink-900">Autor</span>
            <input
              name="author"
              value={author}
              onChange={(event) => setAuthor(event.target.value)}
              required
              autoComplete="off"
              className={fieldClassName}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-ink-900">Status</span>
            <select
              name="status"
              value={status}
              onChange={(event) => {
                const nextStatus = event.target.value;
                setStatus(nextStatus);
                if (nextStatus === "lido" && !finishedAt) {
                  setFinishedAt(todayIso());
                }
              }}
              className={fieldClassName}
            >
              {READING_STATUSES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <Collapse show={status === "lido"}>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-ink-900">
                Terminei em
              </span>
              <input
                type="date"
                name="finished_at"
                value={finishedAt}
                max={todayIso()}
                onChange={(event) => setFinishedAt(event.target.value)}
                className={fieldClassName}
              />
              <span className="text-xs text-ink-500">
                A aba Lido segue esta data, da primeira leitura à última.
              </span>
            </label>
          </Collapse>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-ink-900">
              País de origem
            </span>
            <select
              name="origin_country"
              value={originCountry}
              onChange={(event) => setOriginCountry(event.target.value)}
              className={fieldClassName}
            >
              <option value="">Não informado</option>
              {COUNTRIES.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.name}
                </option>
              ))}
            </select>
            <span className="text-xs text-ink-500">
              País da obra, não o lugar onde você comprou.
            </span>
          </label>

          <Collapse show={showsProgress}>
            <div className="grid grid-cols-2 gap-3">
              <SectionRule className="col-span-2 mt-2">Progresso</SectionRule>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold text-ink-900">
                  Página atual
                </span>
                <input
                  type="number"
                  name="current_page"
                  min="0"
                  inputMode="numeric"
                  value={currentPage}
                  onChange={(event) => setCurrentPage(event.target.value)}
                  className={fieldClassName}
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold text-ink-900">
                  Total de páginas
                </span>
                <input
                  type="number"
                  name="total_pages"
                  min="0"
                  inputMode="numeric"
                  value={totalPages}
                  onChange={(event) => setTotalPages(event.target.value)}
                  className={fieldClassName}
                />
              </label>
              {previewPercent !== null ? (
                <div className="col-span-2">
                  <ReadingProgress
                    currentPage={Number(currentPage) || 0}
                    totalPages={Number(totalPages) || 0}
                  />
                </div>
              ) : (
                <p className="col-span-2 text-xs text-ink-500">
                  Informe o total de páginas para ver o progresso.
                </p>
              )}
            </div>
          </Collapse>

          <SectionRule className="mt-2">Capa</SectionRule>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-ink-900">
              Foto da capa
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={(event) => setCover(event.target.files[0] ?? null)}
              className="w-full text-sm text-ink-500 file:mr-3 file:min-h-11 file:rounded-lg file:border file:border-ink-900/15 file:bg-paper-50 file:px-4 file:text-sm file:font-semibold file:text-ink-900 hover:file:bg-paper-100"
            />
            {isEditing ? (
              <span className="text-xs text-ink-500">
                Deixe em branco para manter a capa atual.
              </span>
            ) : null}
          </label>

          <SectionRule className="mt-2">Notas</SectionRule>
          <Collapse show={allowsRatings} className="flex flex-col gap-5">
              <div className="flex flex-col divide-y divide-ink-900/10">
                {RATING_CATEGORIES.map((category) => (
                  <StarRating
                    key={category.key}
                    label={category.label}
                    hint={category.hint}
                    value={ratings[category.key]}
                    onChange={(value) => handleRatingChange(category.key, value)}
                  />
                ))}
              </div>

              <p className="flex items-baseline justify-between border-t-2 border-ink-900 pt-3">
                <span className="text-sm font-semibold text-ink-900">
                  Média da leitura
                </span>
                <span className="font-display text-3xl font-semibold tabular-nums text-berry-600">
                  <CountUp value={average} decimals={1} duration={0.5} />
                </span>
              </p>
          </Collapse>
          <Collapse show={!allowsRatings}>
            <p className="text-sm text-ink-500">
              Notas ficam disponíveis quando o status for Lendo ou Lido.
            </p>
          </Collapse>

          <SectionRule className="mt-2">Resenha</SectionRule>
          <label className="flex flex-col gap-1.5">
            <span className="sr-only">Resenha</span>
            <textarea
              name="review"
              rows="5"
              value={review}
              onChange={(event) => setReview(event.target.value)}
              placeholder="Escreva o que marcou nessa leitura…"
              className={`${fieldClassName} resize-y font-display text-lg/relaxed sm:text-base/relaxed`}
            />
          </label>

          {error ? (
            <p
              ref={errorRef}
              tabIndex={-1}
              role="alert"
              className="rounded-lg border border-danger-500/25 bg-danger-500/8 px-4 py-3 text-sm text-danger-600"
            >
              {error}
            </p>
          ) : null}

          <div className="sticky -bottom-5 -mx-5 mt-2 flex flex-col-reverse gap-2 border-t border-ink-900/10 bg-paper-50 px-5 py-4 sm:-bottom-8 sm:-mx-8 sm:flex-row sm:justify-end sm:px-8">
            <button
              type="button"
              onClick={requestClose}
              className={buttonClass.ghost}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className={buttonClass.primary}
            >
              {saving
                ? "Salvando…"
                : isEditing
                  ? "Salvar alterações"
                  : "Salvar na estante"}
            </button>
          </div>
        </form>
      </Modal>

      <AnimatePresence>
      {confirmingDiscard ? (
        <ConfirmDialog
          title="Descartar as alterações?"
          description="O que você escreveu neste formulário será perdido."
          confirmLabel="Descartar"
          onConfirm={onClose}
          onCancel={() => setConfirmingDiscard(false)}
        />
      ) : null}
      </AnimatePresence>
    </>
  );
}

export default ReadingFormModal;

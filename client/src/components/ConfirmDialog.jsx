import { useId } from "react";
import Modal from "./Modal";
import { buttonClass } from "./ui";

function ConfirmDialog({
  title,
  description,
  confirmLabel,
  busyLabel = "Aguarde…",
  busy = false,
  onConfirm,
  onCancel,
}) {
  const titleId = useId();

  return (
    <Modal
      labelledBy={titleId}
      onClose={onCancel}
      panelClassName="sm:max-w-sm p-5 pt-3 sm:p-7"
    >
      <h2 id={titleId} className="font-display text-2xl font-semibold text-ink-900">
        {title}
      </h2>
      <p className="mt-2 text-sm text-ink-700">{description}</p>

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className={buttonClass.ghost}
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className={buttonClass.danger}
        >
          {busy ? busyLabel : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export default ConfirmDialog;

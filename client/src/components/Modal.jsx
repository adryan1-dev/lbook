import { useEffect, useRef } from "react";
import { m, useDragControls } from "motion/react";
import { fade, spring, useCompact } from "../lib/motion";

const PANEL = {
  sheet: {
    initial: { y: "100%" },
    animate: { y: 0, transition: spring.soft },
    exit: { y: "100%", transition: { duration: 0.24, ease: [0.4, 0, 1, 1] } },
  },
  lift: {
    initial: { opacity: 0, y: 14, scale: 0.985 },
    animate: { opacity: 1, y: 0, scale: 1, transition: spring.soft },
    exit: { opacity: 0, y: 8, scale: 0.99, transition: fade },
  },
  // Sem transform no painel: deixa a capa compartilhada voar no lugar certo.
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0.22 } },
    exit: { opacity: 0, transition: fade },
  },
};

/**
 * Envolve o <dialog> nativo, que já entrega foco preso, Esc e camada superior.
 * Quem abre renderiza dentro de <AnimatePresence>: o dialog fica aberto até a
 * saída terminar, e só então fecha e devolve o foco a quem o abriu.
 */
function Modal({ labelledBy, onClose, panelClassName = "", desktopMotion = "lift", children }) {
  const dialogRef = useRef(null);
  const compact = useCompact();
  const dragControls = useDragControls();
  const preset = PANEL[compact ? "sheet" : desktopMotion];

  useEffect(() => {
    const dialog = dialogRef.current;
    // O React tira o <dialog> do DOM antes desta limpeza rodar, e aí o navegador
    // não devolve o foco sozinho. Guardamos quem abriu para devolver à mão.
    const opener = document.activeElement;
    if (!dialog.open) {
      dialog.showModal();
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      if (dialog.open) {
        dialog.close();
      }
      if (opener instanceof HTMLElement && opener.isConnected) {
        opener.focus({ preventScroll: true });
      }
    };
  }, []);

  const handleCancel = (event) => {
    event.preventDefault();
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      onCancel={handleCancel}
      className="lb-dialog items-end justify-center pb-[env(safe-area-inset-bottom)] sm:items-center sm:p-6"
    >
      <m.div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-ink-900/45"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.28 } }}
        exit={{ opacity: 0, transition: { duration: 0.22 } }}
      />
      <m.div
        {...preset}
        drag={compact ? "y" : false}
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.7 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 110 || info.velocity.y > 500) {
            onClose();
          }
        }}
        className={`relative flex max-h-[92dvh] w-full flex-col overflow-y-auto overscroll-contain rounded-t-2xl bg-paper-50 text-ink-900 shadow-panel sm:rounded-xl ${panelClassName}`}
      >
        <div
          aria-hidden="true"
          onPointerDown={(event) => dragControls.start(event)}
          className="-mt-1 mb-1 flex h-6 shrink-0 cursor-grab touch-none items-center justify-center active:cursor-grabbing sm:hidden"
        >
          <span className="h-1 w-10 rounded-full bg-ink-900/20" />
        </div>
        {children}
      </m.div>
    </dialog>
  );
}

export default Modal;

import { useEffect, useRef } from "react";
import { AnimatePresence, m } from "motion/react";
import { labelOfStatus } from "../lib/readings";
import { spring, staggerDelay } from "../lib/motion";
import ReadingCard from "./ReadingCard";
import { BookPlus } from "./icons";
import { buttonClass, Thiing } from "./ui";

const EMPTY_ART = {
  all: "shelf",
  quero_comprar: "buy",
  lendo: "reading",
  lido: "read",
  abandonei: "abandoned",
};

const EMPTY_LINE = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: spring.soft },
};

function emptyCopy(statusFilter, hasSearch) {
  if (hasSearch) {
    return {
      art: "search",
      title: "Nenhum resultado",
      body: "Tente outro título ou autor, ou limpe a busca.",
      cta: null,
    };
  }

  if (statusFilter === "all") {
    return {
      art: EMPTY_ART.all,
      title: "Sua biblioteca ainda está vazia",
      body: "Cadastre a primeira leitura para organizar o catálogo e responder “você tem esse?”.",
      cta: "Adicionar à estante",
    };
  }

  return {
    art: EMPTY_ART[statusFilter] ?? "shelf",
    title: `Nada em “${labelOfStatus(statusFilter)}”`,
    body: "Mude o status de uma leitura ou adicione um novo item à estante.",
    cta: "Adicionar à estante",
  };
}

function Shelf({
  readings,
  statusFilter,
  hasSearch = false,
  showStatusBadge,
  onOpenReading,
  onNewReading,
}) {
  // Na primeira montagem a grade entra em cascata; depois, só quem chega anima.
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
  }, []);
  const cascade = !mounted.current;

  if (readings.length === 0) {
    const copy = emptyCopy(statusFilter, hasSearch);

    return (
      <m.div
        key={copy.art}
        className="flex flex-col items-center px-6 py-14 text-center"
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.07 } } }}
      >
        <m.div
          variants={{
            hidden: { opacity: 0, scale: 0.6, rotate: -8, y: 12 },
            show: { opacity: 1, scale: 1, rotate: 0, y: 0, transition: { type: "spring", stiffness: 260, damping: 16 } },
          }}
        >
          <Thiing name={copy.art} className="lb-float size-28 drop-shadow-[0_14px_14px_rgb(28_42_66/14%)]" />
        </m.div>
        <m.p variants={EMPTY_LINE} className="mt-5 font-display text-2xl font-semibold text-ink-900">
          {copy.title}
        </m.p>
        <m.p variants={EMPTY_LINE} className="mx-auto mt-2 max-w-sm text-[0.9375rem] text-ink-500">
          {copy.body}
        </m.p>
        {copy.cta ? (
          <m.div variants={EMPTY_LINE}>
            <button
              type="button"
              onClick={onNewReading}
              className={`${buttonClass.primary} mt-7`}
            >
              <BookPlus className="size-4 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" />
              {copy.cta}
            </button>
          </m.div>
        ) : null}
      </m.div>
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 sm:gap-x-8 lg:grid-cols-4 xl:grid-cols-5">
      <AnimatePresence mode="popLayout" initial={cascade}>
        {readings.map((reading, index) => (
          <m.li
            layout
            key={reading.id}
            className="lb-shelf-item"
            initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
            animate={{
              opacity: 1,
              y: 0,
              filter: "blur(0px)",
              transition: { ...spring.soft, delay: cascade ? staggerDelay(index, 0.05) : 0.05 },
            }}
            exit={{ opacity: 0, scale: 0.94, filter: "blur(4px)", transition: { duration: 0.18 } }}
            transition={spring.soft}
          >
            <ReadingCard
              reading={reading}
              showStatusBadge={showStatusBadge}
              eager={index < 5}
              onOpen={onOpenReading}
            />
          </m.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

export default Shelf;

import { labelOfStatus } from "../lib/readings";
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
  if (readings.length === 0) {
    const copy = emptyCopy(statusFilter, hasSearch);

    return (
      <div className="lb-panel flex flex-col items-center px-6 py-14 text-center">
        <Thiing name={copy.art} className="size-28 drop-shadow-[0_14px_14px_rgb(28_42_66/14%)]" />
        <p className="mt-5 font-display text-2xl font-semibold text-ink-900">
          {copy.title}
        </p>
        <p className="mx-auto mt-2 max-w-sm text-[0.9375rem] text-ink-500">
          {copy.body}
        </p>
        {copy.cta ? (
          <button
            type="button"
            onClick={onNewReading}
            className={`${buttonClass.primary} mt-7`}
          >
            <BookPlus className="size-4" />
            {copy.cta}
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 sm:gap-x-8 lg:grid-cols-4 xl:grid-cols-5">
      {readings.map((reading, index) => (
        <li
          key={reading.id}
          className="lb-shelf-item lb-rise"
          style={{ "--i": Math.min(index, 12) }}
        >
          <ReadingCard
            reading={reading}
            showStatusBadge={showStatusBadge}
            eager={index < 5}
            onOpen={onOpenReading}
          />
        </li>
      ))}
    </ul>
  );
}

export default Shelf;

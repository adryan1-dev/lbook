import { normalizeCountryCode } from "./countries";

export const RATING_CATEGORIES = [
  {
    key: "story",
    label: "Enredo",
    hint: "A trama prende do começo ao fim?",
  },
  {
    key: "characters",
    label: "Personagens",
    hint: "Os personagens são marcantes?",
  },
  {
    key: "edition",
    label: "Edição",
    hint: "Papel, impressão e acabamento: o objeto é bem-feito?",
  },
  {
    key: "final",
    label: "Final",
    hint: "O encerramento fecha bem a história?",
  },
];

export const READING_STATUSES = [
  { value: "biblioteca", label: "Minha biblioteca" },
  { value: "quero_comprar", label: "Quero comprar" },
  { value: "lendo", label: "Lendo" },
  { value: "lido", label: "Lido" },
  { value: "abandonei", label: "Abandonei" },
];

export const DEFAULT_STATUS = "biblioteca";

/** Leituras que a conta já possui — a aba Minha biblioteca lista só estas. */
export const OWNED_STATUSES = new Set([
  "biblioteca",
  "lendo",
  "lido",
  "abandonei",
]);

export function isOwnedStatus(status) {
  return OWNED_STATUSES.has(status);
}

/** Aba Minha biblioteca (`all`) omite Quero comprar; as outras abas filtram o status. */
export function filterByStatus(readings, statusFilter) {
  if (statusFilter === "all") {
    return readings.filter((reading) => isOwnedStatus(reading.status));
  }
  return readings.filter((reading) => reading.status === statusFilter);
}

export const emptyRatings = {
  story: 0,
  characters: 0,
  edition: 0,
  final: 0,
};

export function statusAllowsRatings(status) {
  return status === "lido" || status === "lendo";
}

export function statusShowsProgress(status) {
  return status === "lendo";
}

export function labelOfStatus(status) {
  return (
    READING_STATUSES.find((item) => item.value === status)?.label ?? status
  );
}

/** Percentual 0–100, ou null se não houver total de páginas. */
export function progressPercent(currentPage, totalPages) {
  const total = Number(totalPages) || 0;
  if (total <= 0) {
    return null;
  }
  const current = Math.max(0, Number(currentPage) || 0);
  return Math.min(100, Math.round((current / total) * 100));
}

/** Média das quatro categorias, ou null enquanto alguma estiver sem nota. */
export function averageOf(ratings) {
  const values = RATING_CATEGORIES.map((category) => {
    return Number(ratings[category.key]) || 0;
  });

  if (values.some((value) => value <= 0)) {
    return null;
  }

  const sum = values.reduce((total, value) => total + value, 0);
  return (sum / values.length).toFixed(1);
}

/** Contagens por status. `all` é Minha biblioteca: o que já está na conta, sem Quero comprar. */
export function countByStatus(readings) {
  const counts = {
    all: 0,
    quero_comprar: 0,
    biblioteca: 0,
    lendo: 0,
    lido: 0,
    abandonei: 0,
  };

  for (const reading of readings) {
    if (counts[reading.status] !== undefined) {
      counts[reading.status] += 1;
    }
    if (isOwnedStatus(reading.status)) {
      counts.all += 1;
    }
  }

  return counts;
}

function normalizeSearch(text) {
  return String(text || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim();
}

/** Filtra por título ou autor (acentos ignorados). */
export function filterBySearch(readings, query) {
  const needle = normalizeSearch(query);
  if (!needle) {
    return readings;
  }

  return readings.filter((reading) => {
    const title = normalizeSearch(reading.title);
    const author = normalizeSearch(reading.author);
    return title.includes(needle) || author.includes(needle);
  });
}

/** `YYYY-MM-DD` válido, ou null. */
export function normalizeFinishedAt(value) {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : todayIso(value);
  }
  const text = String(value ?? "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return null;
  }
  return Number.isNaN(Date.parse(`${text}T00:00:00Z`)) ? null : text;
}

/** Hoje no fuso de quem usa, em `YYYY-MM-DD`. */
export function todayIso(now = new Date()) {
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

/** “12 de mar. de 2026” a partir de `YYYY-MM-DD`. */
export function formatFinishedAt(value) {
  const iso = normalizeFinishedAt(value);
  if (!iso) {
    return null;
  }
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Na aba Lido, da última leitura terminada à primeira.
 * Sem data vão para o fim, as cadastradas por último primeiro.
 * As outras abas mantêm a ordem recebida.
 */
export function sortForShelf(readings, statusFilter) {
  if (statusFilter !== "lido") {
    return readings;
  }
  return [...readings].sort((a, b) => {
    const dateA = a.finishedAt;
    const dateB = b.finishedAt;
    if (dateA && dateB && dateA !== dateB) {
      return dateA > dateB ? -1 : 1;
    }
    if (dateA && !dateB) {
      return -1;
    }
    if (!dateA && dateB) {
      return 1;
    }
    return b.id - a.id;
  });
}

/** A persistência fala `books`; a interface fala Leitura. Ver docs/adr/0001. */
export function toReading(book) {
  let status = book.status || "lido";
  if (status === "para_ler") {
    status = "biblioteca";
  }

  return {
    id: book.id,
    title: book.title,
    author: book.author,
    coverUrl: book.image_url || null,
    review: book.review || "",
    status,
    currentPage: Number(book.current_page) || 0,
    totalPages: Number(book.total_pages) || 0,
    originCountry: normalizeCountryCode(
      book.origin_country || book.originCountry,
    ),
    finishedAt: normalizeFinishedAt(book.finished_at ?? book.finishedAt),
    ratings: {
      story: book.story || 0,
      characters: book.characters || 0,
      edition: book.edition || 0,
      final: book.final ?? book.final_score ?? 0,
    },
  };
}

import { describe, expect, it } from "vitest";
import {
  countByStatus,
  filterByStatus,
  normalizeFinishedAt,
  sortForShelf,
} from "./readings";

function reading(overrides) {
  return {
    id: 1,
    title: "Código Limpo",
    author: "Robert C. Martin",
    status: "biblioteca",
    ...overrides,
  };
}

describe("filterByStatus", () => {
  const readings = [
    reading({ id: 1, status: "quero_comprar", title: "Wishlist" }),
    reading({ id: 2, status: "biblioteca", title: "Na estante" }),
    reading({ id: 3, status: "lendo", title: "Lendo agora" }),
    reading({ id: 4, status: "lido", title: "Já li" }),
  ];

  it("keeps Quero comprar out of Minha biblioteca", () => {
    expect(filterByStatus(readings, "all").map((item) => item.title)).toEqual([
      "Na estante",
      "Lendo agora",
      "Já li",
    ]);
  });

  it("lists only Quero comprar on that tab", () => {
    expect(
      filterByStatus(readings, "quero_comprar").map((item) => item.title),
    ).toEqual(["Wishlist"]);
  });
});

describe("countByStatus", () => {
  it("counts Minha biblioteca without Quero comprar", () => {
    const counts = countByStatus([
      reading({ id: 1, status: "quero_comprar" }),
      reading({ id: 2, status: "quero_comprar" }),
      reading({ id: 3, status: "biblioteca" }),
      reading({ id: 4, status: "lido" }),
    ]);

    expect(counts.all).toBe(2);
    expect(counts.quero_comprar).toBe(2);
    expect(counts.biblioteca).toBe(1);
    expect(counts.lido).toBe(1);
  });
});

describe("sortForShelf", () => {
  const readings = [
    reading({ id: 1, status: "lido", title: "Sem data antigo" }),
    reading({ id: 2, status: "lido", title: "Março", finishedAt: "2026-03-10" }),
    reading({ id: 3, status: "lido", title: "Janeiro", finishedAt: "2026-01-05" }),
    reading({ id: 4, status: "lido", title: "Sem data novo" }),
    reading({ id: 5, status: "lido", title: "Dezembro", finishedAt: "2025-12-20" }),
  ];

  it("orders Lido from the first finished to the last, undated at the end", () => {
    expect(sortForShelf(readings, "lido").map((item) => item.title)).toEqual([
      "Dezembro",
      "Janeiro",
      "Março",
      "Sem data antigo",
      "Sem data novo",
    ]);
  });

  it("leaves other tabs in the order received", () => {
    expect(sortForShelf(readings, "all")).toBe(readings);
  });
});

describe("normalizeFinishedAt", () => {
  it("keeps valid ISO dates and drops the rest", () => {
    expect(normalizeFinishedAt("2026-03-10")).toBe("2026-03-10");
    expect(normalizeFinishedAt("2026-03-10T00:00:00.000Z")).toBe("2026-03-10");
    expect(normalizeFinishedAt("")).toBeNull();
    expect(normalizeFinishedAt(null)).toBeNull();
    expect(normalizeFinishedAt("10/03/2026")).toBeNull();
  });

  it("reads a local Date as its calendar day", () => {
    expect(normalizeFinishedAt(new Date(2026, 2, 10))).toBe("2026-03-10");
  });
});

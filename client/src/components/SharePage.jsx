import { useEffect, useState } from "react";
import { fetchSharedLists } from "../lib/store";
import { readingsForShare } from "../lib/lists";
import { toReading } from "../lib/readings";
import ListIndex from "./ListIndex";
import { Footer, Logo, Thiing } from "./ui";
import { DrawnRule } from "./motion/Reveal";

function ShareSection({ title, readings }) {
  if (readings.length === 0) {
    return null;
  }

  return (
    <section className="mt-12">
      <h2 className="pb-2 font-display text-2xl font-semibold text-ink-900">
        {title}
        <sup className="ml-1 text-sm font-medium tabular-nums text-berry-600">
          {readings.length}
        </sup>
      </h2>
      <DrawnRule className="h-0.5 bg-ink-900 print:transform-none!" />
      <ListIndex readings={readings} />
    </section>
  );
}

function SharePage({ token }) {
  const [payload, setPayload] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchSharedLists(token)
      .then((data) => {
        if (cancelled) {
          return;
        }
        if (!data) {
          setError("Este link não existe mais.");
          return;
        }
        setPayload(data);
      })
      .catch((loadError) => {
        if (!cancelled) {
          setError("Este link não existe mais ou foi revogado.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  const readings = (payload?.readings ?? []).map((book) => toReading(book));
  const split = readingsForShare(readings, {
    includeQueroComprar: Boolean(payload?.include_quero_comprar),
    includeOwned: Boolean(payload?.include_owned),
  });

  return (
    <div className="min-h-dvh">
      <header className="border-b border-ink-900/10">
        <div className="mx-auto flex max-w-3xl justify-center px-4 py-3 sm:justify-start sm:px-6">
          <a href="/" className="inline-flex min-h-11 items-center">
            <Logo className="h-7 w-auto" />
          </a>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 pt-10 text-center sm:px-6 sm:pt-14 sm:text-left">
          <h1 className="font-display text-4xl/tight font-semibold text-ink-900 sm:text-5xl/tight">
            {payload?.username
              ? `Listas de ${payload.username}`
              : "Lista de leituras"}
          </h1>
      </div>

      <main className="mx-auto max-w-3xl px-4 py-4 sm:px-6">
        {loading ? (
          <p className="text-center font-display text-lg italic text-ink-500 sm:text-left">Abrindo a lista…</p>
        ) : error ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <Thiing name="abandoned" className="size-24" />
            <p className="mt-4 font-display text-2xl font-semibold text-ink-900">
              Link indisponível
            </p>
            <p className="mt-2 text-sm text-ink-500">{error}</p>
          </div>
        ) : (
          <>
            <p className="text-center font-display text-lg italic text-berry-600 sm:text-left">
              Lista para presente. Sem notas e sem resenha.
            </p>
            {payload.include_quero_comprar ? (
              <ShareSection
                title="Quero comprar"
                readings={split.queroComprar}
              />
            ) : null}
            {payload.include_owned ? (
              <ShareSection title="Já tenho" readings={split.jaTenho} />
            ) : null}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default SharePage;

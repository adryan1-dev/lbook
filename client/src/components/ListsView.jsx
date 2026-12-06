import { useEffect, useState } from "react";
import {
  formatListCopy,
  shareUrl,
  splitHaveAndWishlist,
} from "../lib/lists";
import { usesSupabase } from "../lib/store";
import ListIndex from "./ListIndex";
import { Copy, Link, LinkOff, Printer } from "./icons";
import { buttonClass, Thiing } from "./ui";
import CountUp from "./motion/CountUp";
import { DrawnRule, Reveal } from "./motion/Reveal";

function ListSection({ title, readings, onCopy, copied }) {
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-2 pb-2">
        <h2 className="font-display text-2xl font-semibold text-ink-900">
          {title}
          <sup className="ml-1 font-display text-sm font-medium tabular-nums text-berry-600">
            <CountUp value={readings.length} duration={0.6} />
          </sup>
        </h2>
        <button
          type="button"
          onClick={() => onCopy(readings, title)}
          disabled={readings.length === 0}
          className={`${buttonClass.ghost} px-3 print:hidden`}
        >
          <Copy className="size-4" />
          {copied === title ? "Copiado" : "Copiar"}
        </button>
      </div>
      <DrawnRule className="h-0.5 bg-ink-900 print:transform-none!" />

      {readings.length === 0 ? (
        <p className="py-6 font-display text-lg italic text-ink-500">Nenhuma leitura nesta lista.</p>
      ) : (
        <ListIndex readings={readings} />
      )}
    </section>
  );
}

function ListsView({ readings, shareLink, onSaveLink, onRevokeLink }) {
  const { queroComprar, jaTenho } = splitHaveAndWishlist(readings);
  const [copied, setCopied] = useState("");
  const [includeWish, setIncludeWish] = useState(true);
  const [includeOwned, setIncludeOwned] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!shareLink) {
      return;
    }
    setIncludeWish(shareLink.includeQueroComprar);
    setIncludeOwned(shareLink.includeOwned);
  }, [shareLink]);

  const copySection = async (items, title) => {
    const text = formatListCopy(items);
    if (!text) {
      return;
    }
    await navigator.clipboard.writeText(text);
    setCopied(title);
    window.setTimeout(() => setCopied(""), 2500);
  };

  const publicUrl = shareLink
    ? shareUrl(window.location.origin, shareLink.token)
    : "";

  return (
    <div className="flex flex-col gap-12 print:gap-8">
      <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:justify-between sm:text-left print:hidden">
        <p className="max-w-xl text-[0.9375rem] text-ink-500">
          Copie uma lista para o WhatsApp ou gere um link. Quem recebe vê só o
          que você escolher — sem resenha e sem notas.
        </p>
        <button
          type="button"
          onClick={() => window.print()}
          className={buttonClass.secondary}
        >
          <Printer className="size-4" />
          Imprimir
        </button>
      </div>

      <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
      <ListSection
        title="Quero comprar"
        readings={queroComprar}
        onCopy={copySection}
        copied={copied}
      />
      <ListSection
        title="Já tenho"
        readings={jaTenho}
        onCopy={copySection}
        copied={copied}
      />
      </div>

      {usesSupabase ? (
        <Reveal as="section" className="flex flex-col gap-6 rounded-xl bg-sand-100 p-6 sm:flex-row sm:p-8 print:hidden">
          <Thiing name="envelope" className="mx-auto size-24 shrink-0 sm:mx-0" />
          <div className="min-w-0 flex-1">
          <h2 className="text-center font-display text-2xl font-semibold text-ink-900 sm:text-left">
            Link de lista
          </h2>
          <p className="mt-1 text-center text-sm text-ink-500 sm:text-left">
            O mesmo endereço continua válido se você mudar o que entra. Revogar
            encerra o acesso.
          </p>

          <fieldset className="mt-3 flex flex-col">
            <legend className="sr-only">Listas no link</legend>
            <label className="flex min-h-11 items-center gap-2.5 text-[0.9375rem] font-semibold text-ink-900">
              <input
                type="checkbox"
                className="size-4.5 accent-berry-600"
                checked={includeWish}
                onChange={(event) => setIncludeWish(event.target.checked)}
              />
              Quero comprar
            </label>
            <label className="flex min-h-11 items-center gap-2.5 text-[0.9375rem] font-semibold text-ink-900">
              <input
                type="checkbox"
                className="size-4.5 accent-berry-600"
                checked={includeOwned}
                onChange={(event) => setIncludeOwned(event.target.checked)}
              />
              Já tenho
            </label>
          </fieldset>

          {message ? (
            <p className="mt-3 text-sm text-ink-500" role="status">
              {message}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy || (!includeWish && !includeOwned)}
              onClick={async () => {
                setBusy(true);
                setMessage("");
                try {
                  const saved = await onSaveLink({
                    includeQueroComprar: includeWish,
                    includeOwned,
                  });
                  const url = shareUrl(window.location.origin, saved.token);
                  await navigator.clipboard.writeText(url);
                  setCopied("link");
                  setMessage("Link atualizado e copiado.");
                  window.setTimeout(() => setCopied(""), 2500);
                } catch (error) {
                  setMessage(error.message);
                } finally {
                  setBusy(false);
                }
              }}
              className={buttonClass.primary}
            >
              <Link className="size-4" />
              {shareLink ? "Salvar listas do link" : "Criar link"}
            </button>
            {shareLink ? (
              <>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(publicUrl);
                    setCopied("link");
                    window.setTimeout(() => setCopied(""), 2500);
                  }}
                  className={buttonClass.secondary}
                >
                  <Copy className="size-4" />
                  {copied === "link" ? "Link copiado" : "Copiar link"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    setMessage("");
                    try {
                      await onRevokeLink();
                      setMessage("Link revogado.");
                    } catch (error) {
                      setMessage(error.message);
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className={`${buttonClass.ghost} text-danger-600 hover:bg-danger-500/8 hover:text-danger-600`}
                >
                  <LinkOff className="size-4" />
                  Revogar
                </button>
              </>
            ) : null}
          </div>

          {publicUrl ? (
            <p className="mt-3 truncate font-mono text-xs text-ink-500">{publicUrl}</p>
          ) : null}
          </div>
        </Reveal>
      ) : null}
    </div>
  );
}

export default ListsView;

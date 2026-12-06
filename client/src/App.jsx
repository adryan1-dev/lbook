import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import {
  createReading,
  deleteReading,
  getActiveShareLink,
  listReadings,
  readingToFormData,
  revokeShareLink,
  saveShareLink,
  updateReading,
  usesSupabase,
} from "./lib/store";
import { useAuth } from "./lib/auth";
import {
  countByStatus,
  filterBySearch,
  filterByStatus,
  labelOfStatus,
  sortForShelf,
  todayIso,
} from "./lib/readings";
import { parsePath, pathForView } from "./lib/routes";
import AuthScreen from "./components/AuthScreen";
import ChooseUsernameScreen from "./components/ChooseUsernameScreen";
import ConfirmDialog from "./components/ConfirmDialog";
import Header from "./components/Header";
import ListsView from "./components/ListsView";
import ReadingDetailModal from "./components/ReadingDetailModal";
import ReadingFormModal from "./components/ReadingFormModal";
import SearchBar from "./components/SearchBar";
import SharePage from "./components/SharePage";
import Shelf from "./components/Shelf";
import StatusTabs from "./components/StatusTabs";
import { Refresh } from "./components/icons";
import { buttonClass, Footer } from "./components/ui";
import { spring } from "./lib/motion";

function ShelfSkeleton() {
  return (
    <div aria-hidden="true" className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 sm:gap-x-8 lg:grid-cols-4 xl:grid-cols-5">
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className={index > 1 ? "hidden sm:block" : undefined}>
          <div className="lb-shimmer aspect-2/3 rounded-l-[3px] rounded-r-(--radius-book) bg-paper-200/70" />
          <div className="lb-shimmer mt-4 h-3.5 w-3/4 rounded bg-paper-200/70" />
          <div className="lb-shimmer mt-2 h-3 w-1/2 rounded bg-paper-200/60" />
        </div>
      ))}
    </div>
  );
}

const MapView = lazy(() => import("./components/MapView"));

function App() {
  const { user, username, loading: authLoading, needsUsername, signOut } =
    useAuth();
  const [route, setRoute] = useState(() =>
    parsePath(window.location.pathname),
  );
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [shareLink, setShareLink] = useState(null);
  const [flyToCountry, setFlyToCountry] = useState(null);

  const [selectedId, setSelectedId] = useState(null);
  const [formTarget, setFormTarget] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const view = route.name;
  const userId = user?.id ?? null;
  const selectedReading = readings.find((item) => item.id === selectedId);
  const statusCounts = countByStatus(readings);
  const hasSearch = Boolean(searchQuery.trim());
  // Só a primeira carga mostra o esqueleto; recarregar mantém a estante na tela.
  const showSkeleton = loading && readings.length === 0 && !loadError;
  const byStatus = filterByStatus(readings, statusFilter);
  const visibleReadings = sortForShelf(
    filterBySearch(byStatus, searchQuery),
    statusFilter,
  );

  const go = useCallback((name) => {
    const path = pathForView(name);
    window.history.pushState({}, "", path);
    setRoute(parsePath(path));
  }, []);

  useEffect(() => {
    const onPop = () => setRoute(parsePath(window.location.pathname));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const loadShelf = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setReadings(await listReadings());
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadShareLink = useCallback(async () => {
    if (!usesSupabase) {
      return;
    }
    try {
      setShareLink(await getActiveShareLink());
    } catch {
      setShareLink(null);
    }
  }, []);

  useEffect(() => {
    if (usesSupabase && (authLoading || !userId)) {
      return;
    }
    if (view === "share") {
      return;
    }
    loadShelf();
    loadShareLink();
  }, [loadShelf, loadShareLink, authLoading, userId, view]);

  useEffect(() => {
    if (!feedback) {
      return;
    }
    const timer = setTimeout(() => setFeedback(""), 5000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const handleSubmit = async (payload) => {
    const editing = formTarget?.reading;
    const returnToMapa = formTarget?.afterSave === "mapa";

    if (editing) {
      const updated = await updateReading(editing.id, payload);
      setFeedback(`“${editing.title}” foi atualizado.`);
      if (returnToMapa && updated.originCountry) {
        go("mapa");
        setFlyToCountry(updated.originCountry);
      }
    } else {
      await createReading(payload);
      setFeedback("Leitura adicionada à estante.");
    }

    setFormTarget(null);
    setSelectedId(null);
    await loadShelf();
  };

  const handleStatusChange = async (reading, nextStatus) => {
    await updateReading(
      reading.id,
      readingToFormData(reading, {
        status: nextStatus,
        finishedAt:
          nextStatus === "lido" && !reading.finishedAt ? todayIso() : undefined,
      }),
    );
    setFeedback(
      `“${reading.title}” agora está em ${labelOfStatus(nextStatus)}.`,
    );
    await loadShelf();
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteReading(pendingDelete.id);
      setFeedback(`“${pendingDelete.title}” saiu da estante.`);
      setPendingDelete(null);
      setSelectedId(null);
      await loadShelf();
    } catch (error) {
      setFeedback(error.message);
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      setReadings([]);
      setSelectedId(null);
      setFormTarget(null);
      setPendingDelete(null);
      setShareLink(null);
      go("estante");
    } catch (error) {
      setFeedback(error.message);
    }
  };

  if (view === "share") {
    return <SharePage token={route.token} />;
  }

  if (usesSupabase) {
    if (authLoading) {
      return (
        <div className="flex min-h-dvh items-center justify-center">
          <img src="/lbook-icon.svg" alt="Abrindo…" width="136" height="145" className="lb-float h-14 w-auto" />
        </div>
      );
    }

    if (!user) {
      return <AuthScreen />;
    }

    if (needsUsername) {
      return <ChooseUsernameScreen />;
    }
  }

  return (
    <div className="min-h-dvh">
      <a
        href="#estante"
        className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:m-3 focus:rounded-lg focus:bg-paper-50 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink-900 focus:shadow-panel"
      >
        Pular para a estante
      </a>

      <Header
        count={readings.length}
        username={usesSupabase ? username : null}
        view={view}
        onGoEstante={() => go("estante")}
        onGoMapa={() => go("mapa")}
        onGoListas={() => go("listas")}
        onSignOut={usesSupabase ? handleSignOut : null}
        onNewReading={() => setFormTarget({ reading: null })}
      />

      <main
        id="estante"
        className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10"
      >
        <p role="status" className="sr-only">
          {feedback}
        </p>

        <AnimatePresence initial={false}>
          {feedback && view !== "listas" ? (
            <m.div
              key={feedback}
              aria-hidden="true"
              initial={{ opacity: 0, y: -10, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto", marginBottom: 24 }}
              exit={{ opacity: 0, y: -6, height: 0, marginBottom: 0 }}
              transition={spring.snappy}
              className="overflow-hidden"
            >
              <p className="rounded-lg border border-sand-300 bg-sand-100 px-4 py-3 text-sm text-ink-700">
                {feedback}
              </p>
            </m.div>
          ) : null}
        </AnimatePresence>

        <AnimatePresence mode="wait" initial={false}>
        <m.div
          key={showSkeleton ? "loading" : loadError ? "error" : view}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0, transition: spring.soft }}
          exit={{ opacity: 0, y: -6, transition: { duration: 0.14 } }}
        >
        {showSkeleton ? (
          <>
            <p className="sr-only">Abrindo sua estante…</p>
            <ShelfSkeleton />
          </>
        ) : loadError ? (
          <div className="border-y border-danger-500/25 px-6 py-12 text-center">
            <p className="font-display text-lg font-semibold text-ink-900">
              A estante não carregou
            </p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-ink-500">
              {loadError}
              {usesSupabase
                ? " Verifique sua conexão e tente de novo."
                : " Verifique se o servidor está rodando e tente de novo."}
            </p>
            <button
              type="button"
              onClick={loadShelf}
              className={`${buttonClass.secondary} mt-6`}
            >
              <Refresh className="size-4" />
              Tentar de novo
            </button>
          </div>
        ) : view === "mapa" ? (
          <Suspense
            fallback={
              <p className="py-16 text-center font-display text-lg italic text-ink-500">
                Abrindo o mapa…
              </p>
            }
          >
            <MapView
              readings={readings}
              flyToCountry={flyToCountry}
              onFlyHandled={() => setFlyToCountry(null)}
              onOpenReading={(reading) => setSelectedId(reading.id)}
              onAddCountry={(reading) =>
                setFormTarget({ reading, afterSave: "mapa" })
              }
            />
          </Suspense>
        ) : view === "listas" ? (
          <ListsView
            readings={readings}
            shareLink={shareLink}
            onSaveLink={async (flags) => {
              const saved = await saveShareLink(flags);
              setShareLink(saved);
              setFeedback("Link de lista atualizado.");
              return saved;
            }}
            onRevokeLink={async () => {
              await revokeShareLink();
              setShareLink(null);
              setFeedback("Link de lista revogado.");
            }}
          />
        ) : (
          <div className="flex flex-col gap-8">
            {readings.length > 0 ? (
              <div className="flex flex-col-reverse gap-3 border-b border-ink-900/10 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
                <StatusTabs
                  active={statusFilter}
                  counts={statusCounts}
                  onChange={setStatusFilter}
                />
                <div className="sm:pb-1">
                  <SearchBar value={searchQuery} onChange={setSearchQuery} />
                </div>
              </div>
            ) : null}

            <Shelf
              readings={visibleReadings}
              statusFilter={statusFilter}
              hasSearch={hasSearch}
              showStatusBadge={statusFilter === "all"}
              onOpenReading={(reading) => setSelectedId(reading.id)}
              onNewReading={() => setFormTarget({ reading: null })}
            />
          </div>
        )}
        </m.div>
        </AnimatePresence>
      </main>

      <Footer />

      <AnimatePresence>
      {selectedReading ? (
        <ReadingDetailModal
          key={selectedReading.id}
          reading={selectedReading}
          onEdit={(reading) => {
            setSelectedId(null);
            setFormTarget({ reading });
          }}
          onDelete={(reading) => setPendingDelete(reading)}
          onStatusChange={handleStatusChange}
          onClose={() => setSelectedId(null)}
        />
      ) : null}
      </AnimatePresence>

      <AnimatePresence>
      {formTarget ? (
        <ReadingFormModal
          key={formTarget.reading?.id ?? "new"}
          reading={formTarget.reading}
          onSubmit={handleSubmit}
          onClose={() => setFormTarget(null)}
        />
      ) : null}
      </AnimatePresence>

      <AnimatePresence>
      {pendingDelete ? (
        <ConfirmDialog
          key="confirm-delete"
          title="Remover esta leitura?"
          description={`“${pendingDelete.title}” sai da estante junto com as notas e a resenha. Não dá para desfazer.`}
          confirmLabel="Excluir"
          busyLabel="Removendo…"
          busy={deleting}
          onConfirm={handleDelete}
          onCancel={() => setPendingDelete(null)}
        />
      ) : null}
      </AnimatePresence>
    </div>
  );
}

export default App;

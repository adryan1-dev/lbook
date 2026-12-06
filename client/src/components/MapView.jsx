import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  LngLatBounds,
  Map,
  Marker,
  NavigationControl,
  Popup,
  setWorkerUrl,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  clusterReadingsByCountry,
  firstWithoutCountry,
  readingsWithoutCountry,
} from "../lib/mapClusters";
import { countByStatus, filterByStatus } from "../lib/readings";
import PinPeek from "./PinPeek";
import StatusTabs from "./StatusTabs";
import { Close } from "./icons";
import { buttonClass, Thiing } from "./ui";
import { AnimatePresence, LayoutGroup, m } from "motion/react";
import { DrawnRule } from "./motion/Reveal";
import { spring, useCompact } from "../lib/motion";

// Serve the official ESM worker + shared sibling. Vite's ?worker&url emits an
// IIFE, and MapLibre then constructs it as type:"module" — tiles never parse.
setWorkerUrl(`${import.meta.env.BASE_URL}assets/maplibre-gl-worker.mjs`);

const MAP_STYLE = "https://tiles.openfreemap.org/styles/positron";

/** Pinta o positron com o papel do Lbook: terra creme, água navy bem clara. */
function tintMap(map) {
  for (const layer of map.getStyle()?.layers ?? []) {
    try {
      if (layer.type === "background") {
        map.setPaintProperty(layer.id, "background-color", "#fbecd9");
      } else if (layer.type === "fill" && /water|ocean|sea/i.test(layer.id)) {
        map.setPaintProperty(layer.id, "fill-color", "#dde4ee");
      } else if (layer.type === "fill" && /landcover|landuse|park|wood|grass/i.test(layer.id)) {
        map.setPaintProperty(layer.id, "fill-color", "#f6e3c9");
      } else if (layer.type === "line" && /boundary|admin/i.test(layer.id)) {
        map.setPaintProperty(layer.id, "line-color", "#c9b293");
      } else if (layer.type === "symbol") {
        map.setPaintProperty(layer.id, "text-color", "#536583");
        map.setPaintProperty(layer.id, "text-halo-color", "#fff5e9");
      }
    } catch {
      // Camada sem essa propriedade: segue o estilo original.
    }
  }
}

function MapView({
  readings,
  flyToCountry,
  onFlyHandled,
  onOpenReading,
  onAddCountry,
}) {
  const compact = useCompact();
  const mapNode = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const popupRef = useRef(null);
  const popupNode = useRef(document.createElement("div"));
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedCode, setSelectedCode] = useState(null);
  const [peekIndex, setPeekIndex] = useState(0);

  const visibleReadings = useMemo(
    () => filterByStatus(readings, statusFilter),
    [readings, statusFilter],
  );
  const clusters = useMemo(
    () => clusterReadingsByCountry(readings, statusFilter),
    [readings, statusFilter],
  );
  const missingCount = readingsWithoutCountry(visibleReadings).length;
  const emptyTarget = firstWithoutCountry(visibleReadings);
  const selected = clusters.find((cluster) => cluster.code === selectedCode);
  const statusCounts = countByStatus(
    readings.filter((reading) => reading.originCountry),
  );

  useEffect(() => {
    const node = mapNode.current;
    if (!node) {
      return undefined;
    }

    let map;
    try {
      map = new Map({
        container: node,
        style: MAP_STYLE,
        center: [10, 20],
        zoom: 1.4,
        attributionControl: true,
      });
    } catch (error) {
      setMapError(error.message || "Não foi possível abrir o mapa.");
      return undefined;
    }

    map.addControl(new NavigationControl({ showCompass: false }), "top-right");
    mapRef.current = map;

    const onLoad = () => {
      tintMap(map);
      map.resize();
      setMapReady(true);
      setMapError("");
    };
    const onError = (event) => {
      if (map.loaded()) {
        return;
      }
      const message = event?.error?.message || "O mapa não carregou as tiles.";
      setMapError(message);
    };

    map.on("load", onLoad);
    map.on("error", onError);

    const observer = new ResizeObserver(() => map.resize());
    observer.observe(node);

    return () => {
      observer.disconnect();
      map.off("load", onLoad);
      map.off("error", onError);
      markersRef.current.forEach((marker) => marker.remove());
      popupRef.current?.remove();
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) {
      return;
    }

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = clusters.map((cluster, order) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "lbook-map-pin";
      button.dataset.code = cluster.code;
      // Os pins caem em sequência (ver .lbook-map-pin no CSS), com teto.
      button.style.setProperty("--i", String(Math.min(order, 12)));
      button.setAttribute(
        "aria-label",
        cluster.readings.length > 1
          ? `${cluster.name}, ${cluster.readings.length} leituras`
          : `${cluster.name}, ${cluster.readings[0].title}`,
      );
      if (cluster.readings.length > 1) {
        const badge = document.createElement("span");
        badge.textContent = String(cluster.readings.length);
        button.append(badge);
      }
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        setSelectedCode(cluster.code);
        setPeekIndex(0);
      });

      return new Marker({ element: button, anchor: "bottom" })
        .setLngLat([cluster.lng, cluster.lat])
        .addTo(map);
    });
  }, [clusters, mapReady]);

  useEffect(() => {
    for (const marker of markersRef.current) {
      const element = marker.getElement();
      element.classList.toggle("is-active", element.dataset.code === selectedCode);
    }
  }, [clusters, mapReady, selectedCode]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) {
      return;
    }

    if (clusters.length === 0) {
      map.easeTo({ center: [10, 20], zoom: 1.4 });
      return;
    }

    if (clusters.length === 1) {
      map.easeTo({
        center: [clusters[0].lng, clusters[0].lat],
        zoom: 3.4,
        padding: 48,
      });
      return;
    }

    const bounds = new LngLatBounds();
    for (const cluster of clusters) {
      bounds.extend([cluster.lng, cluster.lat]);
    }
    map.fitBounds(bounds, { padding: 72, maxZoom: 4.2, duration: 600 });
  }, [clusters, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !flyToCountry) {
      return;
    }
    const cluster = clusters.find((item) => item.code === flyToCountry);
    if (cluster) {
      map.flyTo({
        center: [cluster.lng, cluster.lat],
        zoom: 4,
        essential: true,
      });
      setSelectedCode(cluster.code);
      setPeekIndex(0);
    }
    onFlyHandled?.();
  }, [clusters, flyToCountry, mapReady, onFlyHandled]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) {
      return;
    }

    if (!selected || compact) {
      popupRef.current?.remove();
      return;
    }

    if (!popupRef.current) {
      popupRef.current = new Popup({
        offset: 28,
        closeButton: false,
        closeOnClick: false,
        maxWidth: "300px",
        className: "lbook-map-popup",
      });
    }

    popupRef.current
      .setLngLat([selected.lng, selected.lat])
      .setDOMContent(popupNode.current)
      .addTo(map);
  }, [compact, mapReady, selected]);

  const countryList = (
    <LayoutGroup id="map-countries">
    <ul className="flex max-h-64 flex-col divide-y divide-ink-900/10 overflow-y-auto sm:max-h-none">
      {clusters.map((cluster) => {
        const active = cluster.code === selectedCode;
        return (
          <li key={cluster.code}>
            <button
              type="button"
              onClick={() => {
                setSelectedCode(cluster.code);
                setPeekIndex(0);
                mapRef.current?.flyTo({
                  center: [cluster.lng, cluster.lat],
                  zoom: 4,
                  essential: true,
                });
              }}
              className={`flex min-h-11 w-full items-center justify-between gap-3 px-1 text-left text-[0.9375rem] transition-colors duration-150 ease-out ${
                active
                  ? "font-semibold text-berry-600"
                  : "text-ink-700 hover:text-ink-900"
              }`}
            >
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="relative size-2 rounded-full bg-navy-600/40">
                  {active ? (
                    <m.span
                      layoutId="country-dot"
                      transition={spring.snappy}
                      className="absolute -inset-0.5 rounded-full bg-berry-600"
                    />
                  ) : null}
                </span>
                {cluster.name}
              </span>
              <span className="font-display tabular-nums">
                {cluster.readings.length}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
    </LayoutGroup>
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="border-b border-ink-900/10">
      <StatusTabs
        active={statusFilter}
        counts={statusCounts}
        onChange={(value) => {
          setStatusFilter(value);
          setSelectedCode(null);
        }}
      />
      </div>

      {visibleReadings.length > 0 && missingCount > 0 ? (
        <p className="text-center font-display italic text-ink-500 sm:text-left">
          {missingCount === 1
            ? "1 leitura ainda sem país de origem."
            : `${missingCount} leituras ainda sem país de origem.`}
        </p>
      ) : null}

      {mapError ? (
        <p role="alert" className="text-sm text-danger-600">
          {mapError}
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-8">
        <div className="relative overflow-hidden rounded-xl border border-ink-900/10 bg-paper-100 shadow-[0_1px_0_rgb(28_42_66/6%)]">
          <div
            ref={mapNode}
            className="lbook-map h-[70dvh] max-h-[640px] min-h-[320px] w-full"
          />
          {clusters.length === 0 ? (
            <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex justify-center px-4">
              <div className="pointer-events-auto flex max-w-sm flex-col items-center rounded-xl border border-ink-900/10 bg-paper-50 px-5 py-5 text-center shadow-panel">
                <Thiing name="globe" className="size-20" />
                <p className="mt-2 font-display text-xl font-semibold text-ink-900">
                  Sem pins ainda
                </p>
                <p className="mt-1 text-sm text-ink-500">
                  Informe o país de origem nas leituras para marcar o mapa.
                </p>
                {emptyTarget ? (
                  <button
                    type="button"
                    onClick={() => onAddCountry(emptyTarget)}
                    className={`${buttonClass.primary} mt-4`}
                  >
                    Completar “{emptyTarget.title}”
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
        {clusters.length > 0 ? (
          <aside>
            <p className="pb-2 font-display text-2xl font-semibold text-ink-900">
              Países
              <sup className="ml-1 text-sm font-medium tabular-nums text-berry-600">{clusters.length}</sup>
            </p>
            <DrawnRule className="h-0.5 bg-ink-900" />
            {countryList}
          </aside>
        ) : null}
      </div>

      {selected && !compact
        ? createPortal(
            <PinPeek
              cluster={selected}
              index={peekIndex}
              onIndexChange={setPeekIndex}
              onOpenReading={onOpenReading}
            />,
            popupNode.current,
          )
        : null}

      <AnimatePresence>
      {selected && compact ? (
        <m.div
          key="peek-sheet"
          initial={{ y: "100%" }}
          animate={{ y: 0, transition: spring.soft }}
          exit={{ y: "100%", transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }}
          className="fixed inset-x-0 bottom-0 z-30 rounded-t-2xl border-t border-ink-900/10 bg-paper-50 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-panel">
          <div className="mx-auto flex max-w-lg items-start gap-2">
            <PinPeek
              cluster={selected}
              index={peekIndex}
              onIndexChange={setPeekIndex}
              onOpenReading={onOpenReading}
            />
            <button
              type="button"
              onClick={() => setSelectedCode(null)}
              className="ml-auto flex size-11 shrink-0 items-center justify-center rounded-lg text-ink-500 hover:bg-paper-100"
            >
              <Close className="size-4" />
              <span className="sr-only">Fechar</span>
            </button>
          </div>
        </m.div>
      ) : null}
      </AnimatePresence>
    </div>
  );
}

export default MapView;

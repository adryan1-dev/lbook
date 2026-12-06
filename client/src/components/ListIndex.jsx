import { countryName } from "../lib/countries";
import { Reveal } from "./motion/Reveal";

/** Lista no estilo de índice de revista: número, capa pequena, título e autor. */
function ListIndex({ readings }) {
  return (
    <ol className="divide-y divide-ink-900/10">
      {readings.map((reading, index) => (
        <Reveal
          as="li"
          key={reading.id}
          index={index}
          y={10}
          className="flex items-center gap-4 py-3 print:transform-none! print:opacity-100!"
        >
          <span className="w-7 shrink-0 text-right font-display text-sm font-semibold tabular-nums text-berry-600">
            {String(index + 1).padStart(2, "0")}
          </span>
          {reading.coverUrl ? (
            <img
              src={reading.coverUrl}
              alt=""
              loading="lazy"
              className="h-14 w-[2.375rem] shrink-0 rounded-l-[2px] rounded-r-[4px] object-cover shadow-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex h-14 w-[2.375rem] shrink-0 items-end rounded-l-[2px] rounded-r-[4px] bg-sand-200 p-1 font-display text-[0.5rem]/tight font-semibold text-ink-900 shadow-cover"
            >
              <span className="line-clamp-3">{reading.title}</span>
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-base font-semibold text-ink-900">
              {reading.title}
            </p>
            <p className="truncate text-sm text-ink-500">
              {reading.author}
              {reading.originCountry ? (
                <span className="text-ink-400">
                  {" · "}
                  {countryName(reading.originCountry)}
                </span>
              ) : null}
            </p>
          </div>
        </Reveal>
      ))}
    </ol>
  );
}

export default ListIndex;

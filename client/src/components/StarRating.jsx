import { useId, useRef } from "react";
import { m } from "motion/react";
import { Star } from "./icons";

const STARS = [1, 2, 3, 4, 5];

/** Rádios nativos: setas do teclado e leitores de tela funcionam sem JS extra. */
function StarRating({ label, hint, value, onChange }) {
  const name = useId();
  // Só a escolha do usuário acende as estrelas em sequência; abrir o formulário não.
  const touched = useRef(false);

  return (
    <fieldset className="py-3">
      <legend className="float-left font-display text-base font-semibold text-ink-900">
        {label}
      </legend>

      <p className="clear-left text-xs text-ink-500">{hint}</p>

      <div className="-ml-2.5 mt-1 flex items-center justify-between gap-2">
        <div className="flex">
          {STARS.map((star) => (
            <label
              key={star}
              className="flex size-11 cursor-pointer items-center justify-center"
            >
              <input
                type="radio"
                name={name}
                value={star}
                checked={value === star}
                onChange={() => {
                  touched.current = true;
                  onChange(star);
                }}
                className="peer sr-only"
              />
              <m.span
                key={touched.current && star <= value ? `on-${value}` : "idle"}
                className="inline-flex"
                initial={touched.current && star <= value ? { scale: 0.6 } : false}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 16, delay: (star - 1) * 0.045 }}
              >
              <Star
                filled={star <= value}
                className={`size-6 transition-colors duration-150 ease-out peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-berry-600 ${
                  star <= value ? "text-sun-400" : "text-ink-900/12"
                }`}
              />
              </m.span>
              <span className="sr-only">
                {star === 1 ? "1 estrela" : `${star} estrelas`}
              </span>
            </label>
          ))}
        </div>

        <span className="font-display text-lg font-semibold tabular-nums text-ink-900">
          {value || "–"}<span className="text-sm font-normal text-ink-400">/5</span>
        </span>
      </div>
    </fieldset>
  );
}

export default StarRating;

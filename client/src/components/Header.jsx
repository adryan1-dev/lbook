import { useState } from "react";
import { LayoutGroup, m, useMotionValueEvent, useScroll } from "motion/react";
import { BookPlus, LogOut } from "./icons";
import { buttonClass, Logo } from "./ui";
import CountUp from "./motion/CountUp";
import SplitTitle from "./motion/SplitTitle";
import { spring } from "../lib/motion";

function NavLink({ href, current, onClick, children }) {
  return (
    <a
      href={href}
      aria-current={current ? "page" : undefined}
      onClick={(event) => {
        event.preventDefault();
        onClick();
      }}
      className={`relative inline-flex min-h-11 items-center px-1 text-[0.9375rem] font-semibold transition-colors duration-150 ease-out after:absolute after:inset-x-1 after:bottom-1.5 after:h-0.5 after:origin-left after:rounded-full after:bg-ink-900/20 after:transition-transform after:duration-300 after:ease-out-quart ${
        current
          ? "text-ink-900 after:scale-x-0"
          : "text-ink-500 after:scale-x-0 hover:text-ink-900 hover:after:scale-x-100"
      }`}
    >
      {children}
      {current ? (
        <m.span
          layoutId="nav-underline"
          transition={spring.snappy}
          className="absolute inset-x-1 bottom-1.5 h-0.5 rounded-full bg-berry-600"
        />
      ) : null}
    </a>
  );
}

const TITLES = { mapa: "Mapa", listas: "Listas", estante: "Estante" };

const KICKERS = {
  estante: "Tudo o que você tem, quer, lê e já leu.",
  mapa: "De onde vêm as suas leituras.",
  listas: "Para levar à livraria ou mandar para alguém.",
};

function Header({
  count,
  username,
  view,
  onGoEstante,
  onGoMapa,
  onGoListas,
  onSignOut,
  onNewReading,
}) {
  const title = TITLES[view] ?? "Estante";
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  const nav = (
    <>
      <NavLink href="/" current={view === "estante"} onClick={onGoEstante}>
        Estante
      </NavLink>
      <NavLink href="/mapa" current={view === "mapa"} onClick={onGoMapa}>
        Mapa
      </NavLink>
      <NavLink href="/listas" current={view === "listas"} onClick={onGoListas}>
        Listas
      </NavLink>
    </>
  );

  return (
    <>
      <header
        className={`sticky top-0 z-10 border-b bg-paper-50/95 backdrop-saturate-150 transition-[box-shadow,border-color] duration-300 print:relative ${
          scrolled
            ? "border-ink-900/12 shadow-[0_10px_24px_-18px_rgb(28_42_66/45%)]"
            : "border-ink-900/8"
        }`}
      >
        <div
          className={`mx-auto flex max-w-7xl items-center gap-4 px-4 transition-[padding] duration-300 ease-out-quart sm:px-6 ${
            scrolled ? "py-0.5" : "py-2"
          }`}
        >
          <a
            href="/"
            onClick={(event) => {
              event.preventDefault();
              onGoEstante();
            }}
            className="inline-flex min-h-11 shrink-0 items-center"
          >
            <m.span
              className="inline-flex origin-left"
              animate={{ scale: scrolled ? 0.88 : 1 }}
              transition={spring.snappy}
            >
              <Logo className="h-7 w-auto sm:h-8" />
            </m.span>
          </a>

          <LayoutGroup id="nav-desktop">
            <nav
              aria-label="Áreas da estante"
              className="ml-4 hidden items-center gap-5 sm:flex print:hidden"
            >
              {nav}
            </nav>
          </LayoutGroup>

          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2 print:hidden">
            {onSignOut ? (
              <button
                type="button"
                onClick={onSignOut}
                className={`${buttonClass.ghost} px-3`}
              >
                <LogOut className="size-4" />
                Sair
              </button>
            ) : null}
            {view === "estante" ? (
              <span className="hidden sm:block">
                <button
                  type="button"
                  onClick={onNewReading}
                  className={buttonClass.primary}
                >
                  <BookPlus className="size-4 transition-transform duration-300 ease-out-quart group-hover:-rotate-8 group-hover:scale-110" />
                  Adicionar à estante
                </button>
              </span>
            ) : null}
          </div>
        </div>

        <LayoutGroup id="nav-mobile">
          <nav
            aria-label="Áreas da estante"
            className="flex justify-center gap-6 border-t border-ink-900/5 px-4 sm:hidden print:hidden"
          >
            {nav}
          </nav>
        </LayoutGroup>
      </header>

      <div className="mx-auto max-w-7xl px-4 pt-8 text-center sm:px-6 sm:pt-12 sm:text-left">
        {username ? (
          <m.p
            className="text-sm text-ink-500"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            Caderno de <span className="font-semibold text-ink-700">@{username}</span>
          </m.p>
        ) : null}
        <div className="mt-1 flex flex-col items-center gap-x-4 gap-y-1 sm:flex-row sm:items-end">
          <SplitTitle
            key={title}
            text={title}
            className="font-display text-5xl/none font-semibold tracking-tight text-ink-900 sm:text-6xl/none"
          />
          {view === "estante" && count > 0 ? (
            <m.p
              className="font-display text-lg italic text-berry-600 sm:pb-1"
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ ...spring.soft, delay: 0.25 }}
            >
              <CountUp value={count} duration={0.8} /> {count === 1 ? "leitura" : "leituras"}
            </m.p>
          ) : null}
        </div>
        <m.p
          key={view}
          className="mt-3 text-[0.9375rem] text-ink-500"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...spring.soft, delay: 0.18 }}
        >
          {KICKERS[view]}
        </m.p>

        {view === "estante" ? (
          <div className="mt-5 sm:hidden print:hidden">
            <button
              type="button"
              onClick={onNewReading}
              className={`${buttonClass.primary} w-full`}
            >
              <BookPlus className="size-4" />
              Adicionar à estante
            </button>
          </div>
        ) : null}
      </div>
    </>
  );
}

export default Header;

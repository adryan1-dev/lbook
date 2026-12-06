import { BookPlus, LogOut } from "./icons";
import { buttonClass, Logo } from "./ui";

function NavLink({ href, current, onClick, children }) {
  return (
    <a
      href={href}
      aria-current={current ? "page" : undefined}
      onClick={(event) => {
        event.preventDefault();
        onClick();
      }}
      className={`relative inline-flex min-h-11 items-center px-1 text-[0.9375rem] font-semibold transition-colors duration-150 ease-out after:absolute after:inset-x-1 after:bottom-1.5 after:h-0.5 after:rounded-full after:transition-transform after:duration-200 after:ease-out ${
        current
          ? "text-ink-900 after:scale-x-100 after:bg-berry-600"
          : "text-ink-500 after:scale-x-0 after:bg-ink-900/30 hover:text-ink-900 hover:after:scale-x-100"
      }`}
    >
      {children}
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
      <header className="sticky top-0 z-10 border-b border-ink-900/10 bg-paper-50 print:relative">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-2 sm:px-6">
          <a
            href="/"
            onClick={(event) => {
              event.preventDefault();
              onGoEstante();
            }}
            className="inline-flex min-h-11 shrink-0 items-center"
          >
            <Logo className="h-7 w-auto sm:h-8" />
          </a>

          <nav
            aria-label="Áreas da estante"
            className="ml-4 hidden items-center gap-5 sm:flex print:hidden"
          >
            {nav}
          </nav>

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
                  <BookPlus className="size-4" />
                  Adicionar à estante
                </button>
              </span>
            ) : null}
          </div>
        </div>

        <nav
          aria-label="Áreas da estante"
          className="flex justify-center gap-6 border-t border-ink-900/5 px-4 sm:hidden print:hidden"
        >
          {nav}
        </nav>
      </header>

      <div className="mx-auto max-w-7xl px-4 pt-8 text-center sm:px-6 sm:pt-12 sm:text-left">
        {username ? (
          <p className="text-sm text-ink-500">
            Caderno de <span className="font-semibold text-ink-700">@{username}</span>
          </p>
        ) : null}
        <div className="mt-1 flex flex-col items-center gap-x-4 gap-y-1 sm:flex-row sm:items-end">
          <h1 className="font-display text-5xl/none font-semibold tracking-tight text-ink-900 sm:text-6xl/none">
            {title}
          </h1>
          {view === "estante" && count > 0 ? (
            <p className="font-display text-lg italic text-berry-600 sm:pb-1">
              {count} {count === 1 ? "leitura" : "leituras"}
            </p>
          ) : null}
        </div>
        <p className="mt-3 text-[0.9375rem] text-ink-500">{KICKERS[view]}</p>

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

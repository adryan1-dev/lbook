import { useId, useState } from "react";
import { useAuth } from "../lib/auth";
import { LogOut } from "./icons";
import { buttonClass, fieldClass as fieldClassName, Logo, Thiing } from "./ui";

function ChooseUsernameScreen() {
  const titleId = useId();
  const { claimUsername, signOut } = useAuth();
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await claimUsername(username);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 py-12">
      <Logo className="mb-8 h-10 w-auto" />
      <div className="lb-panel w-full max-w-md rounded-xl border border-ink-900/10 bg-paper-50 p-6 text-center shadow-panel sm:p-8 sm:text-left">
        <Thiing name="stand" className="mx-auto size-20 sm:mx-0" />
        <h1 id={titleId} className="mt-4 font-display text-3xl font-semibold text-ink-900">
          Escolha um nome de usuário
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          Ele aparece na sua estante e também serve para entrar, além do email.
        </p>
        <form
          onSubmit={handleSubmit}
          aria-labelledby={titleId}
          className="mt-6 flex flex-col gap-4"
        >
          <label className="flex flex-col gap-1.5 text-left">
            <span className="text-sm font-semibold text-ink-900">
              Nome de usuário
            </span>
            <input
              type="text"
              name="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
              minLength={3}
              maxLength={20}
              autoComplete="username"
              spellCheck={false}
              className={fieldClassName}
            />
          </label>
          {error ? (
            <p role="alert" className="rounded-lg border border-danger-500/25 bg-danger-500/8 px-4 py-3 text-left text-sm text-danger-600">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={busy}
            className={buttonClass.primary}
          >
            {busy ? "Salvando…" : "Salvar e abrir a estante"}
          </button>
        </form>
        <button
          type="button"
          onClick={() => signOut()}
          className={`${buttonClass.ghost} mt-2 w-full`}
        >
          <LogOut className="size-4" />
          Sair
        </button>
      </div>
    </main>
  );
}

export default ChooseUsernameScreen;

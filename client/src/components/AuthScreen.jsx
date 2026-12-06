import { useId, useState } from "react";
import { m } from "motion/react";
import { useAuth } from "../lib/auth";
import { rise, spring } from "../lib/motion";
import { Collapse } from "./motion/Reveal";
import PasswordField from "./PasswordField";
import { buttonClass, fieldClass as fieldClassName, Footer, Logo, Thiing } from "./ui";

const INTRO = { hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } } };
const SHELF = {
  hidden: { opacity: 0, y: 24, rotate: -6 },
  show: { opacity: 1, y: 0, rotate: 0, transition: { ...spring.soft, delay: 0.1 } },
};

function AuthScreen() {
  const titleId = useId();
  const { signIn, signUp, resetPassword } = useAuth();
  const [mode, setMode] = useState("signIn");
  const [identifier, setIdentifier] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      if (mode === "signIn") {
        await signIn(identifier.trim(), password);
      } else if (mode === "signUp") {
        await signUp(email.trim(), username, password, passwordConfirm);
        setMessage("Conta criada! Você já pode usar sua estante.");
        setMode("signIn");
        setIdentifier(email.trim());
        setPassword("");
        setPasswordConfirm("");
      } else {
        await resetPassword(email.trim());
        setMessage(
          "Se existir uma conta com esse email, enviamos um link para redefinir a senha.",
        );
      }
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setBusy(false);
    }
  };

  const titles = {
    signIn: "Entrar na estante",
    signUp: "Criar conta",
    reset: "Esqueci a senha",
  };

  const subtitles = {
    signIn: "Suas leituras ficam salvas na nuvem — acesse de qualquer lugar.",
    signUp: "Cadastre-se para catalogar suas leituras com sua própria estante.",
    reset: "Informe seu email e enviamos um link para redefinir a senha.",
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-20 lg:py-16">
        <m.section
          variants={INTRO}
          initial="hidden"
          animate="show"
          className="flex flex-col items-center text-center lg:items-start lg:text-left"
        >
          <m.span variants={rise} className="inline-flex">
            <Logo className="h-12 w-auto sm:h-14" />
          </m.span>
          <m.p variants={rise} className="mt-8 max-w-md font-display text-3xl/tight font-semibold text-balance text-ink-900 sm:text-5xl/[1.05]">
            Um caderno para tudo o que você <em className="text-berry-600">tem, quer, lê</em> e já leu.
          </m.p>
          <m.p variants={rise} className="mt-4 max-w-sm text-[0.9375rem] text-ink-500">
            Catalogue as leituras, dê notas ao enredo, aos personagens, à edição e ao final, e escreva o que ficou.
          </m.p>
          <m.span variants={SHELF} className="mt-8 hidden origin-bottom lg:block">
            <Thiing name="bookcase" eager className="lb-float size-44 drop-shadow-[0_18px_18px_rgb(28_42_66/16%)]" />
          </m.span>
        </m.section>

      <m.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...spring.soft, delay: 0.2 }}
        className="w-full max-w-md justify-self-center rounded-xl border border-ink-900/10 bg-paper-50 p-6 shadow-panel sm:p-8 lg:justify-self-end">
        <m.div
          key={mode}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={spring.snappy}
        >
          <h1 id={titleId} className="font-display text-3xl font-semibold text-ink-900">
            {titles[mode]}
          </h1>
          <p className="mt-2 text-sm text-ink-500">{subtitles[mode]}</p>
        </m.div>

        <form
          onSubmit={handleSubmit}
          aria-labelledby={titleId}
          className="mt-6 flex flex-col gap-4"
        >
          {mode === "signIn" ? (
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-ink-900">
                Email ou nome de usuário
              </span>
              <input
                type="text"
                name="identifier"
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                required
                autoComplete="username"
                className={fieldClassName}
              />
            </label>
          ) : (
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-ink-900">Email</span>
              <input
                type="email"
                name="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="email"
                className={fieldClassName}
              />
            </label>
          )}

          <Collapse show={mode === "signUp"} gap="1rem">
            <label className="flex flex-col gap-1.5">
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
              <span className="text-xs text-ink-500">
                3–20 caracteres: letras, números e underline. Precisa ser único.
              </span>
            </label>
          </Collapse>

          <Collapse show={mode !== "reset"} gap="1rem">
            <PasswordField
              label="Senha"
              name="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={mode === "signIn" ? "current-password" : "new-password"}
              className={fieldClassName}
            />
          </Collapse>

          <Collapse show={mode === "signUp"} gap="1rem">
            <PasswordField
              label="Confirmar senha"
              name="passwordConfirm"
              value={passwordConfirm}
              onChange={(event) => setPasswordConfirm(event.target.value)}
              autoComplete="new-password"
              className={fieldClassName}
            />
          </Collapse>

          <Collapse show={Boolean(error)} gap="1rem">
            <p role="alert" className="rounded-lg border border-danger-500/25 bg-danger-500/8 px-4 py-3 text-sm text-danger-600">
              {error}
            </p>
          </Collapse>

          <Collapse show={Boolean(message)} gap="1rem">
            <p role="status" className="rounded-lg border border-sand-300 bg-sand-100 px-4 py-3 text-sm text-ink-700">
              {message}
            </p>
          </Collapse>

          <button
            type="submit"
            disabled={busy}
            className={`${buttonClass.primary} mt-2`}
          >
            {busy
              ? "Aguarde…"
              : mode === "signIn"
                ? "Entrar"
                : mode === "signUp"
                  ? "Criar conta"
                  : "Enviar link"}
          </button>
        </form>

        <div className="mt-6 flex flex-col gap-1 border-t border-ink-900/10 pt-4 text-center text-sm text-ink-500">
          {mode === "signIn" ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setMode("signUp");
                  setError("");
                  setMessage("");
                }}
                className="min-h-11 font-semibold text-berry-600 hover:text-berry-700"
              >
                Ainda não tem conta? Criar conta
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("reset");
                  setError("");
                  setMessage("");
                }}
                className="min-h-11 text-ink-500 hover:text-ink-900"
              >
                Esqueci a senha
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMode("signIn");
                setError("");
                setMessage("");
              }}
              className="min-h-11 font-semibold text-berry-600 hover:text-berry-700"
            >
              Voltar para entrar
            </button>
          )}
        </div>
      </m.div>
      </main>
      <Footer />
    </div>
  );
}

export default AuthScreen;

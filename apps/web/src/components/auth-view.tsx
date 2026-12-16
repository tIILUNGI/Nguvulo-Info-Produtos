"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  loginAccount,
  passwordStrengthMessage,
  registerAccount,
  requestPasswordReset,
} from "@/lib/auth-api";
import { AuthShell } from "./auth-shell";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  GoogleMark,
  Info,
  Lock,
  Mail,
  User,
  X,
} from "./icons";

type Mode = "login" | "register" | "forgot";

type FormErrors = {
  name?: string;
  email?: string;
  password?: string;
  accepted?: string;
};

type Feedback = {
  type: "success" | "info" | "error";
  text: string;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function withRetryHint(message: string, retryAfterSeconds?: number): string {
  if (!retryAfterSeconds || retryAfterSeconds < 20) {
    return message;
  }
  const minutes = Math.max(1, Math.ceil(retryAfterSeconds / 60));
  return `${message} Tenta novamente dentro de ${minutes} ${
    minutes === 1 ? "minuto" : "minutos"
  }.`;
}

function toRelativePath(url: string): string {
  try {
    const parsed = new URL(url, window.location.origin);
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return "/login";
  }
}

function safeRedirectPath(value: string | null): string {
  if (!value) return "/conta";
  const trimmed = value.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return "/conta";
  try {
    const parsed = new URL(trimmed, "https://nguvulo.local");
    if (parsed.origin !== "https://nguvulo.local") return "/conta";
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return "/conta";
  }
}

export function AuthView() {
  const router = useRouter();
  const [redirectTo, setRedirectTo] = useState("/conta");
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [accepted, setAccepted] = useState(false);
  const [accountMode, setAccountMode] = useState<"GENERAL" | "BUYER" | "SELLER">("GENERAL");
  const [errors, setErrors] = useState<FormErrors>({});
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resetPath, setResetPath] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    // Applied after hydration so the static shell stays identical on server and client.
    const timer = window.setTimeout(() => {
      setRedirectTo(safeRedirectPath(params.get("redirect")));
      if (params.get("modo") === "registo") {
        setMode("register");
      }
      if (params.get("estado") === "senha-redefinida") {
        setFeedback({
          type: "success",
          text: "Palavra-passe redefinida. Já podes iniciar sessão com as novas credenciais.",
        });
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  function switchMode(nextMode: Mode) {
    setMode(nextMode);
    setErrors({});
    setFeedback(null);
    setResetPath(null);
    setPassword("");
    setShowPassword(false);
    setAccepted(false);
  }

  function validate(): FormErrors {
    const nextErrors: FormErrors = {};
    const trimmedEmail = email.trim();

    if (mode === "register" && name.trim().length < 2) {
      nextErrors.name = "Indica o teu nome completo.";
    }

    if (!emailPattern.test(trimmedEmail)) {
      nextErrors.email = "Introduz um email válido.";
    }

    if (mode === "login" && password.length === 0) {
      nextErrors.password = "Introduz a tua palavra-passe.";
    }

    if (mode === "register") {
      const passwordError = passwordStrengthMessage(password);
      if (passwordError) {
        nextErrors.password = passwordError;
      }
      if (!accepted) {
        nextErrors.accepted =
          "Aceita os termos e a política de privacidade para continuares.";
      }
    }

    return nextErrors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) {
      return;
    }

    const nextErrors = validate();
    setErrors(nextErrors);
    setFeedback(null);
    setResetPath(null);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    const trimmedEmail = email.trim().toLowerCase();

    try {
      if (mode === "forgot") {
        const result = await requestPasswordReset(trimmedEmail);
        if (!result.ok) {
          setFeedback({
            type: "error",
            text: withRetryHint(result.message, result.retryAfterSeconds),
          });
          return;
        }

        setFeedback({ type: "success", text: result.data.message });
        if (result.data.resetUrl) {
          setResetPath(toRelativePath(result.data.resetUrl));
        }
        return;
      }

      if (mode === "login") {
        const result = await loginAccount({
          email: trimmedEmail,
          password,
          remember,
        });

        if (!result.ok) {
          setFeedback({
            type: "error",
            text: withRetryHint(result.message, result.retryAfterSeconds),
          });
          return;
        }

        router.push(redirectTo);
        router.refresh();
        return;
      }

      const result = await registerAccount({
        name: name.trim(),
        email: trimmedEmail,
        password,
        acceptTerms: accepted,
        accountMode,
      });

      if (!result.ok) {
        setFeedback({
          type: "error",
          text: withRetryHint(result.message, result.retryAfterSeconds),
        });
        return;
      }

      router.push(redirectTo);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  const isLogin = mode === "login";
  const isRegister = mode === "register";
  const isForgot = mode === "forgot";

  const title = isLogin
    ? { heading: "Entra na tua conta", text: "Continua de onde ficaste." }
    : isRegister
      ? { heading: "Cria a tua conta", text: "Leva menos de um minuto." }
      : {
          heading: "Recuperar palavra-passe",
          text: "Indica o email da tua conta para receberes um link de reposição.",
        };

  const submitLabel = submitting
    ? isLogin
      ? "A entrar..."
      : isRegister
        ? "A criar conta..."
        : "A enviar..."
    : isLogin
      ? "Entrar"
      : isRegister
        ? "Criar conta"
        : "Enviar link de reposição";

  return (
    <AuthShell>
      <div className="authCard">
        {isForgot ? (
          <button
            type="button"
            className="authBack"
            onClick={() => switchMode("login")}
          >
            <ArrowRight className="iconFlip" />
            Voltar ao início de sessão
          </button>
        ) : (
          <div className="authTabs" role="tablist" aria-label="Entrar ou criar conta">
            <button
              type="button"
              role="tab"
              aria-selected={isLogin}
              className={`authTab${isLogin ? " isActive" : ""}`}
              onClick={() => switchMode("login")}
            >
              Entrar
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRegister}
              className={`authTab${isRegister ? " isActive" : ""}`}
              onClick={() => switchMode("register")}
            >
              Criar conta
            </button>
          </div>
        )}

        <div className="authTitle">
          <h2>{title.heading}</h2>
          <p>{title.text}</p>
        </div>

        <form className="authForm" onSubmit={handleSubmit} noValidate>
          {isRegister ? (
            <div className="field">
              <label htmlFor="auth-name">Nome completo</label>
              <div className={`inputWrap${errors.name ? " hasError" : ""}`}>
                <User />
                <input
                  id="auth-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="O teu nome"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    if (errors.name) {
                      setErrors((previous) => ({ ...previous, name: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "auth-name-error" : undefined}
                />
              </div>
              {errors.name ? (
                <p className="fieldError" id="auth-name-error">
                  <X />
                  {errors.name}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="field">
            <label htmlFor="auth-email">Email</label>
            <div className={`inputWrap${errors.email ? " hasError" : ""}`}>
              <Mail />
              <input
                id="auth-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="nome@email.com"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (errors.email) {
                    setErrors((previous) => ({ ...previous, email: undefined }));
                  }
                }}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "auth-email-error" : undefined}
              />
            </div>
            {errors.email ? (
              <p className="fieldError" id="auth-email-error">
                <X />
                {errors.email}
              </p>
            ) : null}
          </div>

          {!isForgot ? (
            <div className="field">
              <div className="labelRow">
                <label htmlFor="auth-password">Palavra-passe</label>
                {isLogin ? (
                  <button
                    type="button"
                    className="textLink"
                    onClick={() => switchMode("forgot")}
                  >
                    Esqueceste-te da palavra-passe?
                  </button>
                ) : null}
              </div>
              <div className={`inputWrap${errors.password ? " hasError" : ""}`}>
                <Lock />
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  placeholder={
                    isLogin ? "A tua palavra-passe" : "Mínimo 8 caracteres"
                  }
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (errors.password) {
                      setErrors((previous) => ({
                        ...previous,
                        password: undefined,
                      }));
                    }
                  }}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? "auth-password-error" : undefined
                  }
                />
                <button
                  type="button"
                  className="inputAction"
                  aria-label={
                    showPassword
                      ? "Esconder palavra-passe"
                      : "Mostrar palavra-passe"
                  }
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
              {errors.password ? (
                <p className="fieldError" id="auth-password-error">
                  <X />
                  {errors.password}
                </p>
              ) : null}
            </div>
          ) : null}

          {isLogin ? (
            <label className="checkRow">
              <input
                type="checkbox"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
              />
              <span className="checkboxBox">
                <Check />
              </span>
              <span>Manter sessão iniciada</span>
            </label>
          ) : null}

          {isRegister ? (
            <div className="field">
              <span className="fieldLabel">Tipo de conta</span>
              <div className="accountModePicker" role="radiogroup" aria-label="Tipo de conta">
                {[
                  { value: "GENERAL", label: "Conta geral", hint: "Comprar e vender" },
                  { value: "BUYER", label: "Comprador", hint: "Só comprar" },
                  { value: "SELLER", label: "Vendedor", hint: "Vender produtos" },
                ].map((option) => (
                  <label key={option.value} className={`accountModeOption ${accountMode === option.value ? "isSelected" : ""}`}>
                    <input
                      type="radio"
                      name="accountMode"
                      value={option.value}
                      checked={accountMode === option.value}
                      onChange={() => setAccountMode(option.value as "GENERAL" | "BUYER" | "SELLER")}
                    />
                    <span className="accountModeOptionBody">
                      <strong>{option.label}</strong>
                      <span>{option.hint}</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>
          ) : null}

          {isRegister ? (
            <div className="field">
              <label className="checkRow" htmlFor="auth-terms">
                <input
                  id="auth-terms"
                  type="checkbox"
                  checked={accepted}
                  onChange={(event) => {
                    setAccepted(event.target.checked);
                    if (errors.accepted) {
                      setErrors((previous) => ({
                        ...previous,
                        accepted: undefined,
                      }));
                    }
                  }}
                />
                <span className="checkboxBox">
                  <Check />
                </span>
                <span>
                  Aceito os{" "}
                  <Link
                    className="inlineLink"
                    href="/termos"
                    target="_blank"
                    rel="noreferrer"
                  >
                    termos
                  </Link>{" "}
                  e a{" "}
                  <Link
                    className="inlineLink"
                    href="/privacidade"
                    target="_blank"
                    rel="noreferrer"
                  >
                    política de privacidade
                  </Link>
                  .
                </span>
              </label>
              {errors.accepted ? (
                <p className="fieldError">
                  <X />
                  {errors.accepted}
                </p>
              ) : null}
            </div>
          ) : null}

          {feedback ? (
            <div
              className={`authStatus is${
                feedback.type.charAt(0).toUpperCase() + feedback.type.slice(1)
              }`}
              role={feedback.type === "error" ? "alert" : "status"}
            >
              <span className="authStatusIcon">
                {feedback.type === "success" ? <Check /> : <Info />}
              </span>
              <p>{feedback.text}</p>
            </div>
          ) : null}

          {resetPath ? (
            <Link className="btn btnOutline btnBlock resetLinkBtn" href={resetPath}>
              Definir nova palavra-passe
              <ArrowRight />
            </Link>
          ) : null}

          <button
            type="submit"
            className="btn btnAccent btnBlock authSubmit"
            disabled={submitting}
          >
            {submitting ? <span className="btnSpinner" aria-hidden="true" /> : null}
            {submitLabel}
            {!submitting ? <ArrowRight /> : null}
          </button>
        </form>

        {!isForgot ? (
          <>
            <div className="authDivider">
              <span>ou</span>
            </div>

            <button
              type="button"
              className="btn btnOutline btnBlock socialBtn"
              onClick={() =>
                setFeedback({
                  type: "info",
                  text: "O acesso com Google será ativado em breve.",
                })
              }
            >
              <GoogleMark />
              Continuar com Google
            </button>
          </>
        ) : null}

        {isForgot ? (
          <p className="authSwitch">
            Lembraste-te da palavra-passe?{" "}
            <button type="button" onClick={() => switchMode("login")}>
              Entrar
            </button>
          </p>
        ) : (
          <p className="authSwitch">
            {isLogin ? "Ainda não tens conta?" : "Já tens conta?"}{" "}
            <button
              type="button"
              onClick={() => switchMode(isLogin ? "register" : "login")}
            >
              {isLogin ? "Criar conta" : "Entrar"}
            </button>
          </p>
        )}
      </div>

      <p className="authSecurity">
        <Lock />
        Ligação segura e dados tratados com confidencialidade.
      </p>
      <p className="authLegal">
        <Link href="/privacidade">Política de privacidade</Link>
        <span aria-hidden="true">·</span>
        <Link href="/termos">Termos de uso</Link>
      </p>
    </AuthShell>
  );
}

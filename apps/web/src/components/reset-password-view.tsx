"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  confirmPasswordReset,
  passwordStrengthMessage,
} from "@/lib/auth-api";
import { AuthShell } from "./auth-shell";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Info,
  Lock,
  X,
} from "./icons";

type Feedback = {
  type: "success" | "info" | "error";
  text: string;
};

export function ResetPasswordView() {
  const [token, setToken] = useState<string | null>(null);
  const [checkedToken, setCheckedToken] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const timer = window.setTimeout(() => {
      setToken(params.get("token"));
      setCheckedToken(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || !token) {
      return;
    }

    const nextErrors: { password?: string; confirm?: string } = {};
    const passwordError = passwordStrengthMessage(password);
    if (passwordError) {
      nextErrors.password = passwordError;
    }
    if (confirmPassword !== password) {
      nextErrors.confirm = "As palavras-passe não coincidem.";
    }

    setErrors(nextErrors);
    setFeedback(null);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const result = await confirmPasswordReset({ token, password });
      if (!result.ok) {
        setFeedback({
          type: "error",
          text: result.message,
        });
        return;
      }

      setDone(true);
      setPassword("");
      setConfirmPassword("");
      setFeedback({ type: "success", text: result.data.message });
    } finally {
      setSubmitting(false);
    }
  }

  const missingToken = checkedToken && !token;

  return (
    <AuthShell>
      <div className="authCard">
        <Link className="authBack" href="/login">
          <ArrowRight className="iconFlip" />
          Voltar ao início de sessão
        </Link>

        <div className="authTitle">
          <h2>Definir nova palavra-passe</h2>
          <p>
            Escolhe uma palavra-passe com pelo menos 8 caracteres, incluindo
            letras e números.
          </p>
        </div>

        {missingToken ? (
          <div className="authStatus isError" role="alert">
            <span className="authStatusIcon">
              <Info />
            </span>
            <p>
              O link de reposição está incompleto. Pede um novo link a partir do
              ecrã de início de sessão.
            </p>
          </div>
        ) : null}

        {!done && !missingToken ? (
          <form className="authForm" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="reset-password">Nova palavra-passe</label>
              <div className={`inputWrap${errors.password ? " hasError" : ""}`}>
                <Lock />
                <input
                  id="reset-password"
                  name="new-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Mínimo 8 caracteres"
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
                    errors.password ? "reset-password-error" : undefined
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
                <p className="fieldError" id="reset-password-error">
                  <X />
                  {errors.password}
                </p>
              ) : null}
            </div>

            <div className="field">
              <label htmlFor="reset-confirm">Confirmar palavra-passe</label>
              <div className={`inputWrap${errors.confirm ? " hasError" : ""}`}>
                <Lock />
                <input
                  id="reset-confirm"
                  name="confirm-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Repete a nova palavra-passe"
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    if (errors.confirm) {
                      setErrors((previous) => ({
                        ...previous,
                        confirm: undefined,
                      }));
                    }
                  }}
                  aria-invalid={Boolean(errors.confirm)}
                  aria-describedby={
                    errors.confirm ? "reset-confirm-error" : undefined
                  }
                />
              </div>
              {errors.confirm ? (
                <p className="fieldError" id="reset-confirm-error">
                  <X />
                  {errors.confirm}
                </p>
              ) : null}
            </div>

            {feedback ? (
              <div
                className={`authStatus is${
                  feedback.type.charAt(0).toUpperCase() + feedback.type.slice(1)
                }`}
                role="alert"
              >
                <span className="authStatusIcon">
                  <Info />
                </span>
                <p>{feedback.text}</p>
              </div>
            ) : null}

            <button
              type="submit"
              className="btn btnAccent btnBlock authSubmit"
              disabled={submitting}
            >
              {submitting ? (
                <span className="btnSpinner" aria-hidden="true" />
              ) : null}
              {submitting ? "A guardar..." : "Guardar nova palavra-passe"}
              {!submitting ? <ArrowRight /> : null}
            </button>
          </form>
        ) : null}

        {done ? (
          <>
            <div className="authStatus isSuccess" role="status">
              <span className="authStatusIcon">
                <Check />
              </span>
              <p>
                {feedback?.text ??
                  "A tua palavra-passe foi redefinida com sucesso."}
              </p>
            </div>
            <Link
              className="btn btnAccent btnBlock authSubmit"
              href="/login?estado=senha-redefinida"
            >
              Ir para o início de sessão
              <ArrowRight />
            </Link>
          </>
        ) : null}

        {missingToken ? (
          <Link className="btn btnAccent btnBlock authSubmit" href="/login">
            Pedir novo link
            <ArrowRight />
          </Link>
        ) : null}
      </div>

      <p className="authSecurity">
        <Lock />
        Ligação segura e dados tratados com confidencialidade.
      </p>
    </AuthShell>
  );
}

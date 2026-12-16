"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  changePassword,
  getMe,
  listSessions,
  logoutAccount,
  passwordStrengthMessage,
  revokeSession,
  updateProfile,
  type AuthUser,
  type SessionInfo,
} from "@/lib/auth-api";
import { listOrders, orderStatusLabels, type Order } from "@/lib/commerce-api";
import { formatKzMinor } from "@/lib/money";
import { Logo } from "./brand";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Grid,
  Info,
  Key,
  Lock,
  LogOut,
  Mail,
  ShieldCheck,
  ShoppingBag,
  Store,
  User,
  X,
} from "./icons";

type Feedback = {
  type: "success" | "error" | "info";
  text: string;
};

const statusLabels: Record<string, string> = {
  ACTIVE: "Ativa",
  PENDING: "Pendente",
  SUSPENDED: "Suspensa",
  DELETED: "Eliminada",
};

const roleLabels: Record<string, string> = {
  CONSUMER: "Comprador",
  CREATOR: "Criador",
  ORGANIZATION_OWNER: "Proprietário de organização",
  ORGANIZATION_MANAGER: "Gestor de organização",
  FINANCE_MANAGER: "Gestor financeiro",
  INSTRUCTOR: "Formador",
  EVENT_STAFF: "Equipa de eventos",
  MODERATOR: "Moderador",
  SUPPORT: "Suporte",
  ADMIN: "Administrador",
  SUPER_ADMIN: "Super administrador",
  GUEST: "Visitante",
};

function formatDateTime(value: string | null): string {
  if (!value) {
    return "Sem registo";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Sem registo";
  }
  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatDate(value: string | null): string {
  if (!value) {
    return "Sem registo";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Sem registo";
  }
  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function describeDevice(userAgent: string | null): string {
  if (!userAgent) {
    return "Dispositivo desconhecido";
  }

  const browser = /Edg\//.test(userAgent)
    ? "Microsoft Edge"
    : /OPR\//.test(userAgent)
      ? "Opera"
      : /Chrome\//.test(userAgent)
        ? "Chrome"
        : /Firefox\//.test(userAgent)
          ? "Firefox"
          : /Safari\//.test(userAgent)
            ? "Safari"
            : "Navegador";

  const system = /Android/.test(userAgent)
    ? "Android"
    : /iPhone|iPad|iPod/.test(userAgent)
      ? "iOS"
      : /Windows/.test(userAgent)
        ? "Windows"
        : /Mac OS X|Macintosh/.test(userAgent)
          ? "macOS"
          : /Linux/.test(userAgent)
            ? "Linux"
            : "Sistema desconhecido";

  return `${browser} em ${system}`;
}

function initialsOf(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);
  if (parts.length === 0) {
    return "N";
  }
  return parts.map((part) => part.charAt(0).toLocaleUpperCase("pt")).join("");
}

export function AccountView() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [sessions, setSessions] = useState<SessionInfo[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [profileName, setProfileName] = useState("");
  const [profileFeedback, setProfileFeedback] = useState<Feedback | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordFeedback, setPasswordFeedback] = useState<Feedback | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  const [sessionFeedback, setSessionFeedback] = useState<Feedback | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadAccount() {
      const me = await getMe();
      if (!active) {
        return;
      }

      if (!me.ok) {
        if (me.status === 401) {
          router.replace("/login");
          return;
        }
        setLoadError(me.message);
        setLoading(false);
        return;
      }

      setUser(me.data.user);
      setProfileName(me.data.user.name);

      const [sessionResult, ordersResult] = await Promise.all([listSessions(), listOrders()]);
      if (!active) {
        return;
      }
      if (sessionResult.ok) {
        setSessions(sessionResult.data.sessions);
      }
      if (ordersResult.ok) {
        setOrders(ordersResult.data.orders);
      }
      setLoading(false);
    }

    void loadAccount();
    return () => {
      active = false;
    };
  }, [router]);

  const firstName = useMemo(() => {
    if (!user) {
      return "";
    }
    return user.name.trim().split(/\s+/)[0] ?? user.name;
  }, [user]);

  async function refreshSessions() {
    const result = await listSessions();
    if (result.ok) {
      setSessions(result.data.sessions);
    }
  }

  async function handleLogout() {
    if (loggingOut) {
      return;
    }
    setLoggingOut(true);
    await logoutAccount();
    router.push("/login");
    router.refresh();
  }

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingProfile || !user) {
      return;
    }

    const trimmedName = profileName.trim();
    setProfileFeedback(null);

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      setProfileFeedback({
        type: "error",
        text: "O nome deve ter entre 2 e 80 caracteres.",
      });
      return;
    }

    setSavingProfile(true);
    try {
      const result = await updateProfile({ name: trimmedName });
      if (!result.ok) {
        if (result.status === 401) {
          router.replace("/login");
          return;
        }
        setProfileFeedback({ type: "error", text: result.message });
        return;
      }

      setUser((previous) =>
        previous ? { ...previous, ...result.data.user } : result.data.user,
      );
      setProfileName(result.data.user.name);
      setProfileFeedback({
        type: "success",
        text: "Dados atualizados com sucesso.",
      });
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingPassword) {
      return;
    }

    setPasswordFeedback(null);

    if (currentPassword.length === 0) {
      setPasswordFeedback({
        type: "error",
        text: "Introduz a tua palavra-passe atual.",
      });
      return;
    }

    const strengthError = passwordStrengthMessage(newPassword);
    if (strengthError) {
      setPasswordFeedback({ type: "error", text: strengthError });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordFeedback({
        type: "error",
        text: "A confirmação não coincide com a nova palavra-passe.",
      });
      return;
    }

    setSavingPassword(true);
    try {
      const result = await changePassword({
        currentPassword,
        newPassword,
      });
      if (!result.ok) {
        if (result.status === 401) {
          router.replace("/login");
          return;
        }
        setPasswordFeedback({ type: "error", text: result.message });
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordFeedback({ type: "success", text: result.data.message });
      setUser((previous) =>
        previous
          ? { ...previous, passwordChangedAt: new Date().toISOString() }
          : previous,
      );
      await refreshSessions();
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleRevokeSession(session: SessionInfo) {
    if (revokingId) {
      return;
    }
    setRevokingId(session.id);
    setSessionFeedback(null);
    try {
      const result = await revokeSession(session.id);
      if (!result.ok) {
        setSessionFeedback({ type: "error", text: result.message });
        return;
      }
      setSessionFeedback({ type: "success", text: result.data.message });
      await refreshSessions();
    } finally {
      setRevokingId(null);
    }
  }

  if (loading) {
    return (
      <div className="accountPage">
        <div className="accountLoading" role="status">
          <span className="btnSpinner btnSpinnerDark" aria-hidden="true" />
          A carregar a tua conta...
        </div>
      </div>
    );
  }

  if (loadError || !user) {
    return (
      <div className="accountPage">
        <div className="accountCard accountErrorCard">
          <span className="accountSectionIcon">
            <Info />
          </span>
          <h1>Não foi possível abrir a tua conta</h1>
          <p>{loadError ?? "Tenta novamente dentro de alguns instantes."}</p>
          <div className="accountErrorActions">
            <button
              type="button"
              className="btn btnAccent"
              onClick={() => window.location.reload()}
            >
              Tentar novamente
              <ArrowRight />
            </button>
            <Link className="btn btnOutline" href="/">
              Voltar ao site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const roleSummary = user.roles
    .map((role) => roleLabels[role] ?? role)
    .join(", ");
  const statusLabel = statusLabels[user.status] ?? user.status;

  return (
    <div className="accountPage">
      <header className="accountHeader">
        <div className="container accountHeaderInner">
          <Logo />
          <div className="accountHeaderActions">
            <Link className="accountHeaderLink" href="/">
              Ir para o marketplace
              <ArrowUpRight />
            </Link>
            <span className="accountUserChip" aria-label={`Sessão de ${user.name}`}>
              <span className="accountAvatar" aria-hidden="true">
                {initialsOf(user.name)}
              </span>
              <span className="accountUserMeta">
                <strong>{user.name}</strong>
                <span>{user.email}</span>
              </span>
            </span>
            <button
              type="button"
              className="btn btnOutline btnSmall accountLogout"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              <LogOut />
              {loggingOut ? "A sair..." : "Sair"}
            </button>
          </div>
        </div>
      </header>

      <main className="container accountMain">
        <section className="accountHero">
          <span className="heroGlow heroGlowA" aria-hidden="true" />
          <span className="heroGlow heroGlowB" aria-hidden="true" />
          <span className="heroGrid" aria-hidden="true" />
          <div className="accountHeroCopy">
            <span className="eyebrow eyebrowLight">A minha conta</span>
            <h1>Olá, {firstName}.</h1>
            <p>
              Gere os teus dados, a segurança e as sessões da tua conta NGuvulo.
            </p>
          </div>
          <dl className="accountStats">
            <div>
              <dt>Estado da conta</dt>
              <dd>
                <span className="statusPill">
                  <span className="statusDot" aria-hidden="true" />
                  {statusLabel}
                </span>
              </dd>
            </div>
            <div>
              <dt>Membro desde</dt>
              <dd>{formatDate(user.createdAt)}</dd>
            </div>
            <div>
              <dt>Sessões ativas</dt>
              <dd>{user.activeSessions ?? sessions.length}</dd>
            </div>
          </dl>
        </section>

        <div className="accountGrid">
          <div className="accountColumn">
            <section className="accountCard" aria-labelledby="profile-title">
              <div className="accountCardHead">
                <span className="accountSectionIcon">
                  <User />
                </span>
                <div>
                  <h2 id="profile-title">Dados pessoais</h2>
                  <p>Informação associada à tua conta.</p>
                </div>
              </div>

              <form className="accountForm" onSubmit={handleProfileSubmit} noValidate>
                <div className="field">
                  <label htmlFor="account-name">Nome completo</label>
                  <div className="inputWrap">
                    <User />
                    <input
                      id="account-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={profileName}
                      onChange={(event) => {
                        setProfileName(event.target.value);
                        if (profileFeedback) {
                          setProfileFeedback(null);
                        }
                      }}
                    />
                  </div>
                </div>

                <div className="accountReadonlyGrid">
                  <div>
                    <span className="accountReadonlyLabel">Email</span>
                    <span className="accountReadonlyValue">
                      <Mail />
                      {user.email}
                    </span>
                  </div>
                  <div>
                    <span className="accountReadonlyLabel">Tipo de conta</span>
                    <span className="accountReadonlyValue">
                      <ShieldCheck />
                      {roleSummary || "Comprador"}
                    </span>
                  </div>
                </div>

                {profileFeedback ? (
                  <div
                    className={`authStatus is${
                      profileFeedback.type.charAt(0).toUpperCase() +
                      profileFeedback.type.slice(1)
                    }`}
                    role={profileFeedback.type === "error" ? "alert" : "status"}
                  >
                    <span className="authStatusIcon">
                      {profileFeedback.type === "success" ? <Check /> : <Info />}
                    </span>
                    <p>{profileFeedback.text}</p>
                  </div>
                ) : null}

                <div className="accountFormActions">
                  <button
                    type="submit"
                    className="btn btnAccent"
                    disabled={savingProfile}
                  >
                    {savingProfile ? (
                      <span className="btnSpinner" aria-hidden="true" />
                    ) : null}
                    {savingProfile ? "A guardar..." : "Guardar alterações"}
                  </button>
                </div>
              </form>
            </section>

            <section className="accountCard" aria-labelledby="password-title">
              <div className="accountCardHead">
                <span className="accountSectionIcon">
                  <Key />
                </span>
                <div>
                  <h2 id="password-title">Palavra-passe</h2>
                  <p>Altera as credenciais de acesso à tua conta.</p>
                </div>
              </div>

              <form className="accountForm" onSubmit={handlePasswordSubmit} noValidate>
                <div className="field">
                  <label htmlFor="account-current-password">Palavra-passe atual</label>
                  <div className="inputWrap">
                    <Lock />
                    <input
                      id="account-current-password"
                      name="current-password"
                      type="password"
                      autoComplete="current-password"
                      placeholder="A tua palavra-passe atual"
                      value={currentPassword}
                      onChange={(event) => {
                        setCurrentPassword(event.target.value);
                        if (passwordFeedback) {
                          setPasswordFeedback(null);
                        }
                      }}
                    />
                  </div>
                </div>

                <div className="accountPasswordGrid">
                  <div className="field">
                    <label htmlFor="account-new-password">Nova palavra-passe</label>
                    <div className="inputWrap">
                      <Lock />
                      <input
                        id="account-new-password"
                        name="new-password"
                        type="password"
                        autoComplete="new-password"
                        placeholder="Mínimo 8 caracteres"
                        value={newPassword}
                        onChange={(event) => {
                          setNewPassword(event.target.value);
                          if (passwordFeedback) {
                            setPasswordFeedback(null);
                          }
                        }}
                      />
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="account-confirm-password">Confirmar palavra-passe</label>
                    <div className="inputWrap">
                      <Lock />
                      <input
                        id="account-confirm-password"
                        name="confirm-password"
                        type="password"
                        autoComplete="new-password"
                        placeholder="Repete a nova palavra-passe"
                        value={confirmPassword}
                        onChange={(event) => {
                          setConfirmPassword(event.target.value);
                          if (passwordFeedback) {
                            setPasswordFeedback(null);
                          }
                        }}
                      />
                    </div>
                  </div>
                </div>

                {passwordFeedback ? (
                  <div
                    className={`authStatus is${
                      passwordFeedback.type.charAt(0).toUpperCase() +
                      passwordFeedback.type.slice(1)
                    }`}
                    role={passwordFeedback.type === "error" ? "alert" : "status"}
                  >
                    <span className="authStatusIcon">
                      {passwordFeedback.type === "success" ? <Check /> : <Info />}
                    </span>
                    <p>{passwordFeedback.text}</p>
                  </div>
                ) : null}

                <div className="accountFormActions">
                  <button
                    type="submit"
                    className="btn btnDark"
                    disabled={savingPassword}
                  >
                    {savingPassword ? (
                      <span className="btnSpinner" aria-hidden="true" />
                    ) : null}
                    {savingPassword
                      ? "A atualizar..."
                      : "Alterar palavra-passe"}
                  </button>
                  <span className="accountHint">
                    Último acesso: {formatDateTime(user.lastLoginAt)}
                  </span>
                </div>
              </form>
            </section>
          </div>

          <div className="accountColumn">
            <section className="accountCard" aria-labelledby="sessions-title">
              <div className="accountCardHead">
                <span className="accountSectionIcon">
                  <ShieldCheck />
                </span>
                <div>
                  <h2 id="sessions-title">Sessões ativas</h2>
                  <p>Dispositivos com acesso à tua conta.</p>
                </div>
              </div>

              {sessions.length === 0 ? (
                <p className="accountEmptyText">
                  Não existem outras sessões ativas neste momento.
                </p>
              ) : (
                <ul className="sessionList">
                  {sessions.map((session) => (
                    <li className="sessionItem" key={session.id}>
                      <div className="sessionInfo">
                        <strong>
                          {describeDevice(session.userAgent)}
                          {session.current ? (
                            <span className="sessionCurrent">Esta sessão</span>
                          ) : null}
                        </strong>
                        <span>
                          <Clock />
                          Início: {formatDateTime(session.createdAt)}
                        </span>
                        <span>
                          <Info />
                          {session.ipAddress
                            ? `Endereço IP: ${session.ipAddress}`
                            : "Endereço IP não registado"}
                        </span>
                      </div>
                      {!session.current ? (
                        <button
                          type="button"
                          className="sessionRevoke"
                          onClick={() => handleRevokeSession(session)}
                          disabled={revokingId === session.id}
                        >
                          <X />
                          {revokingId === session.id ? "A encerrar..." : "Encerrar"}
                        </button>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}

              {sessionFeedback ? (
                <div
                  className={`authStatus is${
                    sessionFeedback.type === "success" ? "Success" : "Error"
                  }`}
                  role={sessionFeedback.type === "error" ? "alert" : "status"}
                >
                  <span className="authStatusIcon">
                    {sessionFeedback.type === "success" ? <Check /> : <Info />}
                  </span>
                  <p>{sessionFeedback.text}</p>
                </div>
              ) : null}
            </section>

            <section className="accountCard" aria-labelledby="orders-title">
              <div className="accountCardHead">
                <span className="accountSectionIcon">
                  <ShoppingBag />
                </span>
                <div>
                  <h2 id="orders-title">As minhas encomendas</h2>
                  <p>Compras e pagamentos associados à tua conta.</p>
                </div>
              </div>

              {orders.length === 0 ? (
                <p className="accountEmptyText">Ainda não tens encomendas. Quando fizeres uma compra, ela aparece aqui.</p>
              ) : (
                <ul className="orderList">
                  {orders.slice(0, 6).map((order) => (
                    <li key={order.id}>
                      <Link className="orderRow" href={`/conta/encomendas/${order.id}`}>
                        <div className="orderRowMain">
                          <strong>{order.orderNumber}</strong>
                          <span>{order.itemCount} {order.itemCount === 1 ? "artigo" : "artigos"} · {formatKzMinor(order.totalMinor)}</span>
                        </div>
                        <span className={`orderStatus orderStatus-${order.status.toLowerCase()}`}>{orderStatusLabels[order.status]}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="accountCard" aria-labelledby="shortcuts-title">
              <div className="accountCardHead">
                <span className="accountSectionIcon">
                  <Grid />
                </span>
                <div>
                  <h2 id="shortcuts-title">Atalhos</h2>
                  <p>Continua a explorar a NGuvulo.</p>
                </div>
              </div>

              <nav className="accountShortcuts" aria-label="Atalhos da conta">
                <Link href="/">
                  <span>
                    <Store />
                    Explorar o marketplace
                  </span>
                  <ArrowRight />
                </Link>
                <Link href="/#catalogo">
                  <span>
                    <Grid />
                    Ver destaques
                  </span>
                  <ArrowRight />
                </Link>
                <Link href="/privacidade">
                  <span>
                    <ShieldCheck />
                    Privacidade e cookies
                  </span>
                  <ArrowRight />
                </Link>
              </nav>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

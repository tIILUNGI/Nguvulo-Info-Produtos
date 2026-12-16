export type AuthUser = {
  id: string;
  name: string;
  email: string;
  status: string;
  accountMode?: "GENERAL" | "BUYER" | "SELLER";
  avatarUrl?: string | null;
  bio?: string | null;
  phone?: string | null;
  city?: string | null;
  roles: string[];
  createdAt: string;
  lastLoginAt: string | null;
  passwordChangedAt: string | null;
  activeSessions?: number;
};

export type SessionInfo = {
  id: string;
  createdAt: string;
  expiresAt: string;
  ipAddress: string | null;
  userAgent: string | null;
  current: boolean;
};

export type ApiFailure = {
  ok: false;
  status: number;
  message: string;
  retryAfterSeconds?: number;
};

export type ApiSuccess<T> = {
  ok: true;
  status: number;
  data: T;
};

export type ApiResult<T> = ApiSuccess<T> | ApiFailure;

export type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
};

const API_BASE = "/api/v1";

function extractMessage(payload: unknown, status: number): string {
  if (payload && typeof payload === "object" && "message" in payload) {
    const raw = (payload as { message?: unknown }).message;
    if (typeof raw === "string" && raw.trim()) {
      return raw;
    }
    if (Array.isArray(raw) && typeof raw[0] === "string") {
      return raw[0];
    }
  }

  if (status === 429) {
    return "Demasiados pedidos. Aguarda alguns minutos antes de tentares novamente.";
  }
  if (status === 401) {
    return "A sessão expirou. Inicia sessão novamente.";
  }
  if (status === 0) {
    return "Não foi possível ligar ao servidor. Verifica a tua ligação e tenta novamente.";
  }
  return "Ocorreu um erro inesperado. Tenta novamente.";
}

export async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiResult<T>> {
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method: options.method ?? "GET",
      credentials: "same-origin",
      cache: "no-store",
      headers:
        options.body !== undefined
          ? { "Content-Type": "application/json" }
          : undefined,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });

    let payload: unknown = null;
    const text = await response.text();
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = null;
      }
    }

    if (response.ok) {
      return { ok: true, status: response.status, data: payload as T };
    }

    const retryAfterSeconds =
      payload &&
      typeof payload === "object" &&
      "retryAfterSeconds" in payload &&
      typeof (payload as { retryAfterSeconds?: unknown }).retryAfterSeconds ===
        "number"
        ? (payload as { retryAfterSeconds: number }).retryAfterSeconds
        : undefined;

    return {
      ok: false,
      status: response.status,
      message: extractMessage(payload, response.status),
      retryAfterSeconds,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      message:
        "Não foi possível ligar ao servidor. Verifica a tua ligação e tenta novamente.",
    };
  }
}

async function refreshSession(): Promise<boolean> {
  const result = await request<{ user: AuthUser }>("/auth/refresh", {
    method: "POST",
    body: {},
  });
  return result.ok;
}

// Only one refresh request may run at a time in a page. The API rotates and
// revokes the previous refresh token, so two concurrent refreshes would look
// like token reuse and terminate every session for the user.
let refreshInFlight: Promise<boolean> | null = null;

function refreshSessionOnce(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = refreshSession().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

export async function authenticatedRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiResult<T>> {
  const first = await request<T>(path, options);
  if (first.ok || first.status !== 401) {
    return first;
  }

  const refreshed = await refreshSessionOnce();
  if (!refreshed) {
    return first;
  }

  return request<T>(path, options);
}

export type CredentialsInput = {
  email: string;
  password: string;
};

export type RegisterInput = CredentialsInput & {
  name: string;
  acceptTerms: boolean;
  accountMode?: "GENERAL" | "BUYER" | "SELLER";
};

export function registerAccount(input: RegisterInput) {
  return request<{ user: AuthUser }>("/auth/register", {
    method: "POST",
    body: input,
  });
}

export function loginAccount(input: CredentialsInput & { remember: boolean }) {
  return request<{ user: AuthUser }>("/auth/login", {
    method: "POST",
    body: input,
  });
}

export function logoutAccount() {
  return request<{ message: string }>("/auth/logout", {
    method: "POST",
    body: {},
  });
}

export function requestPasswordReset(email: string) {
  return request<{ message: string; resetUrl?: string }>(
    "/auth/forgot-password",
    {
      method: "POST",
      body: { email },
    },
  );
}

export function confirmPasswordReset(input: { token: string; password: string }) {
  return request<{ message: string }>("/auth/reset-password", {
    method: "POST",
    body: input,
  });
}

export function getMe() {
  return authenticatedRequest<{
    user: AuthUser & { activeSessions?: number };
  }>("/auth/me");
}

export type UpdateProfileInput = {
  name: string;
  accountMode?: "GENERAL" | "BUYER" | "SELLER";
  avatarUrl?: string | null;
  bio?: string | null;
  phone?: string | null;
  city?: string | null;
};

export function updateProfile(input: UpdateProfileInput) {
  return authenticatedRequest<{ user: AuthUser }>("/auth/me", {
    method: "PATCH",
    body: input,
  });
}

export function changePassword(input: {
  currentPassword: string;
  newPassword: string;
}) {
  return authenticatedRequest<{ message: string }>("/auth/change-password", {
    method: "POST",
    body: input,
  });
}

export function listSessions() {
  return authenticatedRequest<{ sessions: SessionInfo[] }>("/auth/sessions");
}

export function revokeSession(sessionId: string) {
  return authenticatedRequest<{ message: string }>(
    `/auth/sessions/${encodeURIComponent(sessionId)}`,
    { method: "DELETE" },
  );
}

export function passwordStrengthMessage(password: string): string | null {
  if (password.length < 8 || password.length > 72) {
    return "A palavra-passe deve ter entre 8 e 72 caracteres.";
  }
  if (!/^(?=.*[A-Za-zÀ-ÿ])(?=.*\d).+$/.test(password)) {
    return "A palavra-passe deve incluir letras e números.";
  }
  return null;
}

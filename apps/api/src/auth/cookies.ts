import type { Request, Response } from 'express';

export const ACCESS_COOKIE = 'nguvulo_access';
export const REFRESH_COOKIE = 'nguvulo_refresh';
export const REFRESH_COOKIE_PATH = '/api/v1/auth';

export type CookieOptions = {
  secure: boolean;
  refreshMaxAgeMs?: number;
};

export function readCookie(request: Request, name: string): string | undefined {
  const header = request.headers.cookie;
  if (!header) {
    return undefined;
  }

  for (const part of header.split(';')) {
    const separator = part.indexOf('=');
    if (separator === -1) {
      continue;
    }
    const key = part.slice(0, separator).trim();
    if (key === name) {
      try {
        return decodeURIComponent(part.slice(separator + 1).trim());
      } catch {
        return undefined;
      }
    }
  }

  return undefined;
}

export function setAuthCookies(
  response: Response,
  tokens: { accessToken: string; refreshToken: string },
  options: CookieOptions & { accessMaxAgeMs: number; refreshMaxAgeMs: number; persistent: boolean },
): void {
  response.cookie(ACCESS_COOKIE, tokens.accessToken, {
    httpOnly: true,
    secure: options.secure,
    sameSite: 'lax',
    path: '/',
    maxAge: options.accessMaxAgeMs,
  });

  response.cookie(REFRESH_COOKIE, tokens.refreshToken, {
    httpOnly: true,
    secure: options.secure,
    sameSite: 'lax',
    path: REFRESH_COOKIE_PATH,
    ...(options.persistent ? { maxAge: options.refreshMaxAgeMs } : {}),
  });
}

export function clearAuthCookies(response: Response, secure: boolean): void {
  response.clearCookie(ACCESS_COOKIE, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
  });
  response.clearCookie(REFRESH_COOKIE, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: REFRESH_COOKIE_PATH,
  });
}

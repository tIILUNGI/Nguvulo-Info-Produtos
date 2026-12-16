"use client";

import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import {
  getConsentServerSnapshot,
  getConsentSnapshot,
  openConsentPreferences,
  setConsent,
  subscribeConsent,
} from "@/lib/consent";

export function CookieConsent() {
  const consent = useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    getConsentServerSnapshot,
  );

  if (consent !== "unset") {
    return null;
  }

  return (
    <aside
      className="cookieBanner"
      role="dialog"
      aria-label="Preferências de cookies"
      aria-live="polite"
    >
      <div className="cookieBannerText">
        <strong>Cookies e privacidade</strong>
        <p>
          Usamos cookies essenciais para o funcionamento do site. Com a tua
          autorização, usamos também cookies de análise para melhorar a
          experiência. <Link href="/privacidade">Saber mais</Link>
        </p>
      </div>
      <div className="cookieBannerActions">
        <button
          type="button"
          className="btn btnOutline btnSmall"
          onClick={() => setConsent("denied")}
        >
          Só essenciais
        </button>
        <button
          type="button"
          className="btn btnAccent btnSmall"
          onClick={() => setConsent("granted")}
        >
          Aceitar todos
        </button>
      </div>
    </aside>
  );
}

export function CookiePreferencesButton({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => openConsentPreferences()}
    >
      {children}
    </button>
  );
}

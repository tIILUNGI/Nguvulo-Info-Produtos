"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { Globe } from "./icons";

function AngolaFlag() {
  return (
    <svg viewBox="0 0 24 16" width="20" height="14" aria-hidden="true" style={{ borderRadius: 2, display: "block" }}>
      <rect width="24" height="8" fill="#ce1126" />
      <rect y="8" width="24" height="8" fill="#000" />
      <path d="M9 6.2l.7 1.4 1.6.2-1.2 1 .4 1.5L9 9.5 7.5 10.3l.4-1.5-1.2-1 1.6-.2z" fill="#f9d616" />
      <path d="M11.2 6.1a2.8 2.8 0 1 0 0 3.8" fill="none" stroke="#f9d616" strokeWidth=".9" />
    </svg>
  );
}
function UkFlag() {
  return (
    <svg viewBox="0 0 24 16" width="20" height="14" aria-hidden="true" style={{ borderRadius: 2, display: "block" }}>
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0l24 16M24 0L0 16" stroke="#fff" strokeWidth="3" />
      <path d="M0 0l24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.8" />
      <path d="M12 0v16M0 8h24" stroke="#fff" strokeWidth="5" />
      <path d="M12 0v16M0 8h24" stroke="#C8102E" strokeWidth="3" />
    </svg>
  );
}

export function LanguageSwitch({ className = "" }: { className?: string }) {
  const { locale, setLocale } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <div className={`langSwitch ${className}`} ref={ref}>
      <button type="button" className="langBtnTrigger" aria-label="Idioma" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <Globe />
      </button>
      {open ? (
        <div className="langMenu" role="menu">
          <button type="button" className={`langMenuItem ${locale === "pt" ? "isActive" : ""}`} onClick={() => { setLocale("pt"); setOpen(false); }}>
            <AngolaFlag /> <span>Português (AO)</span>
          </button>
          <button type="button" className={`langMenuItem ${locale === "en" ? "isActive" : ""}`} onClick={() => { setLocale("en"); setOpen(false); }}>
            <UkFlag /> <span>English (UK)</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}

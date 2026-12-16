"use client";

import { useEffect, useState } from "react";
import { getMe } from "@/lib/auth-api";
import { DashboardShell } from "./dashboard-shell";
import { Check, Copy, Info } from "./icons";

export function DashboardIndicacoes() {
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => { setOrigin(window.location.origin); }, []);
  useEffect(() => {
    getMe().then((r) => {
      if (r.ok) {
        const base = (r.data.user.name || "nguvulo").toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 8) || "nguvulo";
        setCode(base + r.data.user.id.slice(0, 4));
      }
    });
  }, []);

  const link = origin ? `${origin}/?ref=${encodeURIComponent(code)}` : "";
  async function copy() {
    if (!link) return;
    await navigator.clipboard.writeText(link);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <DashboardShell title="Indicações" subtitle="Partilha o teu link e acompanha indicações.">
      <div className="dashGrid">
        <section className="dashCard">
          <div className="dashCardHead"><div><h2>O teu link de indicação</h2><p>Quem se registar ou visitar por este link fica associado à tua indicação.</p></div></div>
          <div className="field">
            <label>Link</label>
            <div className="inputWrap"><input readOnly value={link || "A carregar..."} /></div>
          </div>
          <div className="dashFormActions" style={{ marginTop: 14 }}>
            <button type="button" className="btn btnAccent" onClick={copy}><Copy /> {copied ? "Copiado" : "Copiar link"}</button>
            <a className="btn btnOutline" href={link ? `https://wa.me/?text=${encodeURIComponent("Conhece a NGuvulo: " + link)}` : "#"} target="_blank" rel="noreferrer">Partilhar no WhatsApp</a>
          </div>
          <p className="orderSimNote" style={{ marginTop: 14 }}><Info /> O rastreio de cliques por referência já está ativo. Comissões automáticas de indicação e saques de saldo de indicação serão ligados numa fase seguinte.</p>
        </section>
        <section className="dashCard">
          <div className="dashCardHead"><div><h2>Como funciona</h2><p>Modelo de indicação NGuvulo.</p></div></div>
          <div className="reviewList">
            <div className="reviewRow"><span>1. Partilha o link</span><strong>O visitante entra com a tua referência.</strong></div>
            <div className="reviewRow"><span>2. Compra/conta</span><strong>A referência fica registada no sistema.</strong></div>
            <div className="reviewRow"><span>3. Recompensa</span><strong>Comissões automáticas: em configuração.</strong></div>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}

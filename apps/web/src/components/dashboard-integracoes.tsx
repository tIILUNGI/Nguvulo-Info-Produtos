"use client";

import { useState } from "react";
import { DashboardShell } from "./dashboard-shell";
import { CreditCard, Info } from "./icons";

const items = [
  { name: "Multicaixa Express", status: "Em preparação", desc: "Pagamentos locais para Angola. O checkout já suporta o método em modo de demonstração." },
  { name: "Transferência bancária", status: "Em preparação", desc: "Confirmação por referência/comprovativo." },
  { name: "Webhooks", status: "Planeado", desc: "Notificações de eventos (vendas, pagamentos, produtos)." },
  { name: "Pixels / Analytics", status: "Disponível", desc: "Google Analytics por variável de ambiente (NEXT_PUBLIC_GA_MEASUREMENT_ID)." },
];

export function DashboardIntegracoes() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <DashboardShell title="Integrações" subtitle="Conecta pagamentos, analytics e ferramentas ao teu negócio.">
      <section className="dashCard">
        <div className="dashCardHead"><div><h2>Integrações disponíveis</h2><p>Estado real das integrações do sistema.</p></div></div>
        <div className="dashList">
          {items.map((it) => (
            <div key={it.name} className="dashListRow" style={{ alignItems: "flex-start" }}>
              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <span className="accountSectionIcon" style={{ width: 38, height: 38 }}><CreditCard /></span>
                <div>
                  <strong>{it.name}</strong>
                  <p className="dashMuted">{it.desc}</p>
                  {open === it.name ? <p className="dashMuted" style={{ marginTop: 8 }}>Configuração: {it.status === "Disponível" ? "ativa por variável de ambiente no deploy." : "será ativada quando o provedor/credenciais estiverem ligados."}</p> : null}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span className="typeBadge">{it.status}</span>
                <button type="button" className="btn btnOutline btnSmall" onClick={() => setOpen(open === it.name ? null : it.name)}>{open === it.name ? "Fechar" : "Gerir"}</button>
              </div>
            </div>
          ))}
        </div>
        <p className="orderSimNote" style={{ marginTop: 14 }}><Info /> Pagamentos reais exigem credenciais do provedor. O fluxo já está preparado para trocar o provedor sem alterar o checkout.</p>
      </section>
    </DashboardShell>
  );
}

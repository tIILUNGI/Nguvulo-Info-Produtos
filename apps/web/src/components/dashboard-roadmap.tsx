"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "./dashboard-shell";
import { Info, Plus, X } from "./icons";

type Item = { id: string; status: string; title: string; desc: string; mine?: boolean };
const base: Item[] = [
  { id: "r1", status: "Em construção", title: "Pagamentos reais (Multicaixa Express)", desc: "Integração com provedor real e confirmação automática." },
  { id: "r2", status: "Em construção", title: "Entrega digital automática", desc: "Acesso/libertação automática de ficheiros após pagamento confirmado." },
  { id: "r3", status: "Planeado", title: "Comissões de afiliado automáticas", desc: "Cálculo, saldo e levantamento de comissões." },
  { id: "r4", status: "Planeado", title: "Módulo de equipa e permissões", desc: "Convites, papéis e auditoria." },
  { id: "r5", status: "Planeado", title: "Comunidades", desc: "Espaços privados para clientes/alunos." },
];
const KEY = "nguvulo.roadmapSuggestions.v1";

export function DashboardRoadmap() {
  const [items, setItems] = useState<Item[]>(base);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");

  useEffect(() => {
    try {
      const mine = JSON.parse(localStorage.getItem(KEY) || "[]");
      if (Array.isArray(mine)) setItems([...mine, ...base]);
    } catch {}
  }, []);

  function submit() {
    if (!title.trim()) return;
    const next: Item = { id: String(Date.now()), status: "Sugestão", title: title.trim(), desc: desc.trim() || "Sugestão enviada.", mine: true };
    const mine = [next, ...items.filter((i) => i.mine)];
    localStorage.setItem(KEY, JSON.stringify(mine));
    setItems([next, ...items]);
    setTitle(""); setDesc(""); setOpen(false);
  }

  return (
    <DashboardShell title="Roadmap" subtitle="Acompanha o que está a ser construído no NGuvulo.">
      <section className="dashCard">
        <div className="dashCardHead">
          <div><h2>Próximas entregas</h2><p>Transparência sobre o estado real do produto.</p></div>
          <button type="button" className="btn btnAccent btnSmall" onClick={() => setOpen((v) => !v)}><Plus /> Sugerir funcionalidade</button>
        </div>

        {open ? (
          <div className="dashForm" style={{ display: "grid", gap: 12, marginBottom: 16, padding: 16, border: "1px solid var(--line)", borderRadius: 14, background: "var(--surface-soft)" }}>
            <div className="field"><label>Título</label><div className="inputWrap"><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: saque automático" /></div></div>
            <div className="field"><label>Descrição</label><div className="inputWrap"><input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="O que precisas que o sistema faça" /></div></div>
            <div className="dashFormActions">
              <button type="button" className="btn btnAccent" onClick={submit} disabled={!title.trim()}>Enviar sugestão</button>
              <button type="button" className="btn btnOutline" onClick={() => setOpen(false)}><X /> Cancelar</button>
            </div>
          </div>
        ) : null}

        <div className="dashList">
          {items.map((it) => (
            <div key={it.id} className="dashListRow">
              <div><strong>{it.title}</strong><p className="dashMuted">{it.desc}</p></div>
              <span className="typeBadge">{it.status}</span>
            </div>
          ))}
        </div>
        <p className="orderSimNote" style={{ marginTop: 14 }}><Info /> Sugestões ficam guardadas localmente neste dispositivo. O registo central de feedback/votos será ligado ao backend.</p>
      </section>
    </DashboardShell>
  );
}

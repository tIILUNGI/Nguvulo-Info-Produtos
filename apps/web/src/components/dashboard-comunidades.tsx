"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "./dashboard-shell";
import { Info, Plus, Trash, Users, X } from "./icons";

type Community = { id: string; name: string; description: string; createdAt: string };

const KEY = "nguvulo.communities.v1";
function load(): Community[] {
  if (typeof window === "undefined") return [];
  try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; }
}
function save(list: Community[]) { localStorage.setItem(KEY, JSON.stringify(list)); }

export function DashboardComunidades() {
  const [items, setItems] = useState<Community[]>([]);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => { setItems(load()); }, []);

  function create() {
    const n = name.trim();
    if (!n) return;
    const next: Community = { id: String(Date.now()), name: n, description: description.trim(), createdAt: new Date().toISOString() };
    const list = [next, ...items];
    setItems(list); save(list);
    setName(""); setDescription(""); setOpen(false);
  }

  function remove(id: string) {
    const item = items.find((i) => i.id === id);
    if (!window.confirm(`Tens a certeza que pretendes apagar a comunidade "${item?.name || "esta comunidade"}"?`)) return;
    const list = items.filter((i) => i.id !== id);
    setItems(list); save(list);
  }

  return (
    <DashboardShell title="Comunidades" subtitle="Reúne os teus clientes e alunos num só sítio.">
      <section className="dashCard">
        <div className="dashCardHead">
          <div><h2>As tuas comunidades</h2><p>Canais, membros e acesso por produto.</p></div>
          <button type="button" className="btn btnAccent btnSmall" onClick={() => setOpen((v) => !v)}><Plus /> Criar comunidade</button>
        </div>

        {open ? (
          <div className="dashForm" style={{ display: "grid", gap: 12, marginBottom: 16, padding: 16, border: "1px solid var(--line)", borderRadius: 14, background: "var(--surface-soft)" }}>
            <div className="field"><label>Nome da comunidade</label><div className="inputWrap"><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Alunos de Design" /></div></div>
            <div className="field"><label>Descrição</label><div className="inputWrap"><input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Para quem é esta comunidade" /></div></div>
            <div className="dashFormActions">
              <button type="button" className="btn btnAccent" onClick={create} disabled={!name.trim()}>Criar comunidade</button>
              <button type="button" className="btn btnOutline" onClick={() => setOpen(false)}><X /> Cancelar</button>
            </div>
          </div>
        ) : null}

        {items.length === 0 ? (
          <div className="dashEmpty"><Users /><p>Ainda não tens comunidades.</p><span className="dashMuted">Cria a primeira para organizar os teus clientes ou alunos.</span></div>
        ) : (
          <div className="dashList">
            {items.map((c) => (
              <div key={c.id} className="dashListRow">
                <div>
                  <strong>{c.name}</strong>
                  <p className="dashMuted">{c.description || "Sem descrição"} · criada em {new Date(c.createdAt).toLocaleDateString("pt-AO")}</p>
                </div>
                <button type="button" className="btn btnOutline btnSmall" onClick={() => remove(c.id)}><Trash /> Remover</button>
              </div>
            ))}
          </div>
        )}

        <p className="orderSimNote" style={{ marginTop: 14 }}><Info /> As comunidades são guardadas localmente neste dispositivo por agora. A versão completa (membros, canais, acesso por compra/subscrição e moderação) será ligada ao backend.</p>
      </section>
    </DashboardShell>
  );
}

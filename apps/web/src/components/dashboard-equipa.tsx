"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "./dashboard-shell";
import { Info, Plus, Trash, Users, X } from "./icons";

type Member = { id: string; name: string; email: string; role: string; status: "Pendente" | "Ativo" };

const KEY = "nguvulo.team.v1";
function load(): Member[] { if (typeof window === "undefined") return []; try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } }
function save(list: Member[]) { localStorage.setItem(KEY, JSON.stringify(list)); }

export function DashboardEquipa() {
  const [items, setItems] = useState<Member[]>([]);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Editor");

  useEffect(() => { setItems(load()); }, []);

  function invite() {
    if (!name.trim() || !email.trim()) return;
    const next: Member = { id: String(Date.now()), name: name.trim(), email: email.trim(), role, status: "Pendente" };
    const list = [next, ...items];
    setItems(list); save(list);
    setName(""); setEmail(""); setRole("Editor"); setOpen(false);
  }
  function remove(id: string) {
    const item = items.find((i) => i.id === id);
    if (!window.confirm(`Tens a certeza que pretendes remover "${item?.name || "este membro"}" da equipa?`)) return;
    const list = items.filter((i) => i.id !== id);
    setItems(list); save(list);
  }

  return (
    <DashboardShell title="Equipa" subtitle="Convida pessoas para ajudar a gerir a tua conta.">
      <section className="dashCard">
        <div className="dashCardHead">
          <div><h2>Membros da equipa</h2><p>{items.length} membro(s)/convite(s).</p></div>
          <button type="button" className="btn btnAccent btnSmall" onClick={() => setOpen((v) => !v)}><Plus /> Convidar pessoa</button>
        </div>

        {open ? (
          <div className="dashForm" style={{ display: "grid", gap: 12, marginBottom: 16, padding: 16, border: "1px solid var(--line)", borderRadius: 14, background: "var(--surface-soft)" }}>
            <div className="field"><label>Nome</label><div className="inputWrap"><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome da pessoa" /></div></div>
            <div className="field"><label>Email</label><div className="inputWrap"><input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@exemplo.com" /></div></div>
            <div className="field"><label>Função</label><div className="inputWrap"><select className="dashSelect" value={role} onChange={(e) => setRole(e.target.value)}><option>Editor</option><option>Suporte</option><option>Financeiro</option><option>Administrador</option></select></div></div>
            <div className="dashFormActions">
              <button type="button" className="btn btnAccent" onClick={invite} disabled={!name.trim() || !email.trim()}>Guardar convite</button>
              <button type="button" className="btn btnOutline" onClick={() => setOpen(false)}><X /> Cancelar</button>
            </div>
          </div>
        ) : null}

        {items.length === 0 ? (
          <div className="dashEmpty"><Users /><p>Ainda não tens ninguém na equipa.</p></div>
        ) : (
          <div className="dashList">
            {items.map((m) => (
              <div key={m.id} className="dashListRow">
                <div><strong>{m.name}</strong><p className="dashMuted">{m.email} · {m.role}</p></div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span className="typeBadge">{m.status}</span>
                  <button type="button" className="btn btnOutline btnSmall" onClick={() => remove(m.id)}><Trash /> Remover</button>
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="orderSimNote" style={{ marginTop: 14 }}><Info /> Convites guardados localmente por agora. O envio real de convites, permissões e auditoria será ligado ao backend (com controlo de acesso por função).</p>
      </section>
    </DashboardShell>
  );
}

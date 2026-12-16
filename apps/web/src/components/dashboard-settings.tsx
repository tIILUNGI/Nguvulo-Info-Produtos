"use client";

import { useEffect, useState, type FormEvent } from "react";
import { changePassword, getMe, listSessions, revokeSession, updateProfile, type AuthUser, type SessionInfo } from "@/lib/auth-api";
import { DashboardShell } from "./dashboard-shell";
import { Check, X } from "./icons";

export function DashboardSettings() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [sessions, setSessions] = useState<SessionInfo[]>([]);
  const [name, setName] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPass, setSavingPass] = useState(false);
  const [passMsg, setPassMsg] = useState<string | null>(null);
  const [passErr, setPassErr] = useState<string | null>(null);

  async function load() {
    const [me, sess] = await Promise.all([getMe(), listSessions()]);
    if (me.ok) { setUser(me.data.user); setName(me.data.user.name); }
    if (sess.ok) setSessions(sess.data.sessions);
  }
  useEffect(() => { void load(); }, []);

  async function onProfile(e: FormEvent) {
    e.preventDefault();
    setProfileErr(null); setProfileMsg(null); setSavingProfile(true);
    const res = await updateProfile(name.trim());
    setSavingProfile(false);
    if (!res.ok) { setProfileErr(res.message); return; }
    setUser(res.data.user); setProfileMsg("Perfil atualizado.");
  }

  async function onPassword(e: FormEvent) {
    e.preventDefault();
    setPassErr(null); setPassMsg(null); setSavingPass(true);
    const res = await changePassword({ currentPassword, newPassword });
    setSavingPass(false);
    if (!res.ok) { setPassErr(res.message); return; }
    setCurrentPassword(""); setNewPassword(""); setPassMsg(res.data.message || "Palavra-passe atualizada.");
  }

  async function onRevoke(id: string) {
    await revokeSession(id);
    await load();
  }

  return (
    <DashboardShell title="Definições" subtitle="Perfil, segurança e sessões da conta.">
      <div className="dashGrid">
        <section className="dashCard">
          <div className="dashCardHead"><div><h2>Perfil</h2><p>Atualiza o nome da tua conta.</p></div></div>
          <form className="dashForm" onSubmit={onProfile}>
            <div className="field">
              <label htmlFor="s-name">Nome</label>
              <div className="inputWrap"><input id="s-name" value={name} onChange={(e) => setName(e.target.value)} /></div>
            </div>
            <div className="field">
              <label>Email</label>
              <div className="inputWrap"><input value={user?.email || ""} readOnly /></div>
            </div>
            {profileErr ? <div className="authStatus isError" role="alert"><span className="authStatusIcon"><X /></span><p>{profileErr}</p></div> : null}
            {profileMsg ? <div className="authStatus isSuccess" role="status"><span className="authStatusIcon"><Check /></span><p>{profileMsg}</p></div> : null}
            <div className="dashFormActions"><button className="btn btnAccent" type="submit" disabled={savingProfile}>{savingProfile ? "A guardar..." : "Guardar perfil"}</button></div>
          </form>
        </section>

        <section className="dashCard">
          <div className="dashCardHead"><div><h2>Segurança</h2><p>Altera a tua palavra-passe.</p></div></div>
          <form className="dashForm" onSubmit={onPassword}>
            <div className="field">
              <label htmlFor="s-current">Palavra-passe atual</label>
              <div className="inputWrap"><input id="s-current" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} /></div>
            </div>
            <div className="field">
              <label htmlFor="s-new">Nova palavra-passe</label>
              <div className="inputWrap"><input id="s-new" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} /></div>
            </div>
            {passErr ? <div className="authStatus isError" role="alert"><span className="authStatusIcon"><X /></span><p>{passErr}</p></div> : null}
            {passMsg ? <div className="authStatus isSuccess" role="status"><span className="authStatusIcon"><Check /></span><p>{passMsg}</p></div> : null}
            <div className="dashFormActions"><button className="btn btnAccent" type="submit" disabled={savingPass}>{savingPass ? "A atualizar..." : "Atualizar palavra-passe"}</button></div>
          </form>
        </section>
      </div>

      <section className="dashCard" style={{ marginTop: 18 }}>
        <div className="dashCardHead"><div><h2>Sessões ativas</h2><p>Controla os dispositivos com acesso à tua conta.</p></div></div>
        {sessions.length === 0 ? <p className="accountEmptyText">Sem sessões ativas.</p> : (
          <ul className="sessionList">
            {sessions.map((s) => (
              <li key={s.id} className="sessionRow">
                <div className="sessionMain">
                  <strong>{s.current ? "Esta sessão" : "Sessão"}</strong>
                  <span>{s.ipAddress || "IP indisponível"} · {new Date(s.createdAt).toLocaleString("pt-AO")}</span>
                </div>
                {!s.current ? <button type="button" className="btn btnOutline btnSmall" onClick={() => onRevoke(s.id)}>Terminar</button> : <span className="orderStatus orderStatus-paid">Atual</span>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </DashboardShell>
  );
}

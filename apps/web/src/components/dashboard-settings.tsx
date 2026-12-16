"use client";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { changePassword, getMe, listSessions, revokeSession, updateProfile, type AuthUser, type SessionInfo } from "@/lib/auth-api";
import { uploadFile } from "@/lib/commerce-api";
import { DashboardShell } from "./dashboard-shell";
import { Check, X } from "./icons";

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("") || "N";
}

export function DashboardSettings() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [sessions, setSessions] = useState<SessionInfo[]>([]);
  const [name, setName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [bio, setBio] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [accountMode, setAccountMode] = useState<"GENERAL" | "BUYER" | "SELLER">("GENERAL");
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPass, setSavingPass] = useState(false);
  const [passMsg, setPassMsg] = useState<string | null>(null);
  const [passErr, setPassErr] = useState<string | null>(null);

  async function load() {
    const [me, sess] = await Promise.all([getMe(), listSessions()]);
    if (me.ok) {
      setUser(me.data.user);
      setName(me.data.user.name);
      setAvatarUrl(me.data.user.avatarUrl || "");
      setBio(me.data.user.bio || "");
      setPhone(me.data.user.phone || "");
      setCity(me.data.user.city || "");
      setAccountMode((me.data.user.accountMode as any) || "GENERAL");
    }
    if (sess.ok) setSessions(sess.data.sessions);
  }
  useEffect(() => { void load(); }, []);

  async function onAvatar(file: File | null) {
    if (!file) return;
    setProfileErr(null); setProfileMsg(null); setUploadingAvatar(true);
    const res = await uploadFile(file);
    setUploadingAvatar(false);
    if (!res.ok) { setProfileErr(res.message); return; }
    setAvatarUrl(res.data.file.url);
  }

  async function onProfile(e: FormEvent) {
    e.preventDefault();
    setProfileErr(null); setProfileMsg(null); setSavingProfile(true);
    const res = await updateProfile({ name: name.trim(), accountMode, avatarUrl: avatarUrl || null, bio: bio.trim() || null, phone: phone.trim() || null, city: city.trim() || null });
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
    <DashboardShell title="Defini��es" subtitle="Perfil, seguran�a e sess�es da conta.">
      <div className="dashGrid">
        <section className="dashCard">
          <div className="dashCardHead"><div><h2>Perfil</h2><p>Informa��es da tua conta e do teu perfil p�blico.</p></div></div>
          <form className="dashForm" onSubmit={onProfile}>
            <div className="profileAvatarRow">
              <div className="profileAvatar" aria-hidden="true">
                {avatarUrl ? <Image src={avatarUrl} alt="" fill sizes="72px" style={{ objectFit: "cover" }} /> : <span>{initials(name || user?.name || "N")}</span>}
              </div>
              <div className="profileAvatarMeta">
                <strong>{name || user?.name || "Conta"}</strong>
                <p>{user?.email || ""}</p>
                <div className="profileAvatarActions">
                  <label className="btn btnOutline btnSmall" style={{ cursor: "pointer" }}>
                    {uploadingAvatar ? "A enviar..." : "Carregar foto"}
                    <input type="file" accept="image/png,image/jpeg,image/webp" style={{ display: "none" }} onChange={(e) => void onAvatar(e.target.files?.[0] || null)} disabled={uploadingAvatar} />
                  </label>
                  {avatarUrl ? <button type="button" className="btn btnGhost btnSmall" onClick={() => setAvatarUrl("")}>Remover</button> : null}
                </div>
              </div>
            </div>

            <div className="field">
              <label htmlFor="s-name">Nome</label>
              <div className="inputWrap"><input id="s-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} /></div>
            </div>
            <div className="field">
              <label htmlFor="s-bio">Bio</label>
              <div className="inputWrap"><textarea id="s-bio" value={bio} onChange={(e) => setBio(e.target.value)} maxLength={280} rows={3} placeholder="Fala um pouco sobre ti ou sobre o que vendes." /></div>
            </div>
            <div className="dashFormRow">
              <div className="field">
                <label htmlFor="s-phone">Telefone / WhatsApp</label>
                <div className="inputWrap"><input id="s-phone" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={40} placeholder="+244 ..." /></div>
              </div>
              <div className="field">
                <label htmlFor="s-city">Cidade</label>
                <div className="inputWrap"><input id="s-city" value={city} onChange={(e) => setCity(e.target.value)} maxLength={80} placeholder="Luanda" /></div>
              </div>
            </div>
            <div className="field">
              <label htmlFor="s-mode">Tipo de conta</label>
              <div className="inputWrap">
                <select id="s-mode" value={accountMode} onChange={(e) => setAccountMode(e.target.value as any)}>
                  <option value="GENERAL">Geral (comprar e vender)</option>
                  <option value="BUYER">Comprador</option>
                  <option value="SELLER">Vendedor</option>
                </select>
              </div>
            </div>
            <div className="field">
              <label>Email</label>
              <div className="inputWrap"><input value={user?.email || ""} readOnly /></div>
            </div>
            {profileErr ? <div className="authStatus isError" role="alert"><span className="authStatusIcon"><X /></span><p>{profileErr}</p></div> : null}
            {profileMsg ? <div className="authStatus isSuccess" role="status"><span className="authStatusIcon"><Check /></span><p>{profileMsg}</p></div> : null}
            <div className="dashFormActions"><button className="btn btnAccent" type="submit" disabled={savingProfile || uploadingAvatar}>{savingProfile ? "A guardar..." : "Guardar perfil"}</button></div>
          </form>
        </section>

        <section className="dashCard">
          <div className="dashCardHead"><div><h2>Seguran�a</h2><p>Altera a tua palavra-passe.</p></div></div>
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
        <div className="dashCardHead"><div><h2>Sess�es ativas</h2><p>Controla os dispositivos com acesso � tua conta.</p></div></div>
        {sessions.length === 0 ? <p className="accountEmptyText">Sem sess�es ativas.</p> : (
          <ul className="sessionList">
            {sessions.map((s) => (
              <li key={s.id} className="sessionRow">
                <div className="sessionMain">
                  <strong>{s.current ? "Esta sess�o" : "Sess�o"}</strong>
                  <span>{s.ipAddress || "IP indispon�vel"} � {new Date(s.createdAt).toLocaleString("pt-AO")}</span>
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

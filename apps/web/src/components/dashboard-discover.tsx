"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getMe } from "@/lib/auth-api";
import { listMyProducts, type SellerProduct } from "@/lib/commerce-api";
import { DashboardShell } from "./dashboard-shell";
import { Globe, Info, Plus, Store, X } from "./icons";

type StoreProfile = { name: string; bio: string; whatsapp: string; city: string; };

const KEY = "nguvulo.storeProfile.v1";

function loadProfile(): StoreProfile {
  if (typeof window === "undefined") return { name: "", bio: "", whatsapp: "", city: "" };
  try { return { name: "", bio: "", whatsapp: "", city: "", ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return { name: "", bio: "", whatsapp: "", city: "" }; }
}

export function DashboardDiscover() {
  const [profile, setProfile] = useState<StoreProfile>({ name: "", bio: "", whatsapp: "", city: "" });
  const [draft, setDraft] = useState<StoreProfile>({ name: "", bio: "", whatsapp: "", city: "" });
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const p = loadProfile();
    setProfile(p);
    setDraft(p);
    getMe().then((r) => {
      if (r.ok) {
        setProfile((cur) => ({ ...cur, name: cur.name || r.data.user.name || "" }));
        setDraft((cur) => ({ ...cur, name: cur.name || r.data.user.name || "" }));
      }
    });
    listMyProducts().then((r) => { if (r.ok) setProducts(r.data.products || []); });
  }, []);

  const published = products.filter((p) => p.status === "PUBLISHED").length;
  const hasProfile = Boolean(profile.name.trim() || profile.bio.trim() || profile.whatsapp.trim() || profile.city.trim());

  function save() {
    const next = { name: draft.name.trim(), bio: draft.bio.trim(), whatsapp: draft.whatsapp.trim(), city: draft.city.trim() };
    localStorage.setItem(KEY, JSON.stringify(next));
    setProfile(next);
    setEditing(false);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  return (
    <DashboardShell title="Discover / Gestão" subtitle="Perfil público e presença dos teus produtos no marketplace.">
      <div className="dashGrid">
        <section className="dashCard">
          <div className="dashCardHead">
            <div><h2>{hasProfile ? "Perfil da loja" : "Criar perfil da loja"}</h2><p>Como apareces no marketplace.</p></div>
            {!editing ? (
              <button type="button" className="btn btnAccent btnSmall" onClick={() => { setDraft(profile); setEditing(true); }}>
                {hasProfile ? <><Store /> Gerir perfil</> : <><Plus /> Criar perfil</>}
              </button>
            ) : null}
          </div>

          {saved ? <div className="dashNotice">Perfil guardado.</div> : null}

          {!editing ? (
            <div className="reviewList">
              <div className="reviewRow"><span>Nome</span><strong>{profile.name || "Sem nome definido"}</strong></div>
              <div className="reviewRow"><span>Bio</span><strong>{profile.bio || "Sem descrição"}</strong></div>
              <div className="reviewRow"><span>Cidade</span><strong>{profile.city || "Não definida"}</strong></div>
              <div className="reviewRow"><span>WhatsApp</span><strong>{profile.whatsapp || "Não definido"}</strong></div>
              <div className="reviewRow"><span>Produtos publicados</span><strong>{published}</strong></div>
              <div className="reviewRow"><span>Visibilidade</span><strong>{published > 0 ? "Ativo no catálogo" : "Sem produtos publicados"}</strong></div>
            </div>
          ) : (
            <div className="dashForm" style={{ display: "grid", gap: 12 }}>
              <div className="field"><label>Nome da loja / vendedor</label><div className="inputWrap"><input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Ex.: Studio Muxima" /></div></div>
              <div className="field"><label>Descrição</label><div className="inputWrap"><input value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} placeholder="O que vendes e para quem" /></div></div>
              <div className="field"><label>Cidade</label><div className="inputWrap"><input value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} placeholder="Luanda" /></div></div>
              <div className="field"><label>WhatsApp</label><div className="inputWrap"><input value={draft.whatsapp} onChange={(e) => setDraft({ ...draft, whatsapp: e.target.value })} placeholder="9XXXXXXXX" /></div></div>
              <div className="dashFormActions">
                <button type="button" className="btn btnAccent" onClick={save}>Guardar perfil</button>
                <button type="button" className="btn btnOutline" onClick={() => { setDraft(profile); setEditing(false); }}><X /> Cancelar</button>
              </div>
            </div>
          )}
          <p className="orderSimNote" style={{ marginTop: 14 }}><Info /> O perfil é guardado localmente neste dispositivo por agora. A publicação pública de loja (link próprio, capa, verificação) será ligada ao backend na próxima etapa.</p>
        </section>

        <section className="dashCard">
          <div className="dashCardHead"><div><h2>Presença</h2><p>O que o cliente vê.</p></div></div>
          <div className="dashEmpty"><Globe /><p>{published > 0 ? "Os teus produtos já podem ser descobertos no catálogo." : "Publica um produto para aparecer no Discover."}</p></div>
          <div className="dashFormActions" style={{ justifyContent: "center" }}>
            <Link className="btn btnOutline btnSmall" href="/conta/produtos">Ver meus produtos</Link>
            <Link className="btn btnAccent btnSmall" href="/conta/produtos/novo"><Plus /> Criar produto</Link>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}

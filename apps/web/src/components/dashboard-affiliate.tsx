"use client";

import { useEffect, useState } from "react";
import { getAffiliateMe } from "@/lib/commerce-api";
import { DashboardShell } from "./dashboard-shell";
import { Check, Copy, Users } from "./icons";

type Affiliate = { id: string; code: string; isActive: boolean; totalClicks: number; createdAt: string };

export function DashboardAffiliate() {
  const [affiliate, setAffiliate] = useState<Affiliate | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    getAffiliateMe().then((res) => {
      if (!active) return;
      if (res.ok) setAffiliate(res.data.affiliate);
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const link = affiliate ? `${typeof window !== "undefined" ? window.location.origin : ""}/?ref=${affiliate.code}` : "";

  async function copy() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  }

  return (
    <DashboardShell title="Afiliados" subtitle="Partilha produtos da NGuvulo e acompanha o teu perfil de afiliado.">
      <div className="dashGrid">
        <section className="dashCard">
          <div className="dashCardHead">
            <div>
              <h2>O teu perfil de afiliado</h2>
              <p>Usa o teu código para identificar recomendações.</p>
            </div>
          </div>
          {loading ? (
            <p className="accountEmptyText">A carregar...</p>
          ) : affiliate ? (
            <div className="affiliateBox">
              <div className="affiliateCodeRow">
                <span className="affiliateLabel">Código</span>
                <strong className="affiliateCode">{affiliate.code}</strong>
              </div>
              <div className="affiliateCodeRow">
                <span className="affiliateLabel">Link de referência</span>
                <div className="affiliateLinkRow">
                  <input className="affiliateLinkInput" value={link} readOnly />
                  <button type="button" className="btn btnOutline btnSmall" onClick={copy}>
                    {copied ? <Check /> : <Copy />}
                    {copied ? "Copiado" : "Copiar"}
                  </button>
                </div>
              </div>
              <div className="affiliateStats">
                <div><span>Estado</span><strong>{affiliate.isActive ? "Ativo" : "Inativo"}</strong></div>
                <div><span>Cliques registados</span><strong>{affiliate.totalClicks}</strong></div>
              </div>
              <p className="accountEmptyText">As comissões e relatórios detalhados serão ligados quando o módulo de comissões estiver ativo. O teu código e perfil já ficam guardados.</p>
            </div>
          ) : (
            <div className="dashEmpty">
              <Users />
              <p>Não foi possível carregar o perfil de afiliado.</p>
            </div>
          )}
        </section>

        <section className="dashCard">
          <div className="dashCardHead">
            <div>
              <h2>Como funciona</h2>
              <p>Modelo simples para começar.</p>
            </div>
          </div>
          <ol className="affiliateSteps">
            <li><strong>Partilha o teu link</strong><span>Envia o link com o teu código para a tua audiência.</span></li>
            <li><strong>O cliente compra</strong><span>A referência identifica a origem da recomendação.</span></li>
            <li><strong>Acompanha resultados</strong><span>O painel vai mostrar cliques, conversões e comissões.</span></li>
          </ol>
        </section>
      </div>
    </DashboardShell>
  );
}

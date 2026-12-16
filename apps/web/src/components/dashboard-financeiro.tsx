"use client";

import { useEffect, useMemo, useState } from "react";
import { getDashboardSummary, listMySales } from "@/lib/commerce-api";
import { formatKzMinor } from "@/lib/money";
import { DashboardShell } from "./dashboard-shell";
import { Info, Wallet } from "./icons";

type Sale = {
  totalMinor: number;
  status: string;
  createdAt: string;
  productTitle: string;
  orderNumber: string;
  sellerNetMinor?: number;
  commissionMinor?: number;
};

export function DashboardFinanceiro() {
  const [, setSummary] = useState<any>(null);
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([getDashboardSummary(), listMySales()]).then(([s, v]) => {
      if (!active) return;
      if (s.ok) setSummary(s.data.summary);
      if (v.ok) setSales(v.data.sales);
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const totals = useMemo(() => {
    const paid = sales.filter((s) => s.status === "PAID");
    const pending = sales.filter((s) => s.status !== "PAID");
    const gross = paid.reduce((n, s) => n + (s.totalMinor || 0), 0);
    const commission = paid.reduce(
      (n, s) => n + (s.commissionMinor ?? Math.round((s.totalMinor || 0) / 11)),
      0,
    );
    const net = paid.reduce(
      (n, s) => n + (s.sellerNetMinor ?? Math.round((s.totalMinor || 0) / 1.1)),
      0,
    );
    const pendingTotal = pending.reduce((n, s) => n + (s.totalMinor || 0), 0);
    return { gross, commission, net, pendingTotal, paidCount: paid.length };
  }, [sales]);

  return (
    <DashboardShell title="Financeiro" subtitle="Acompanha o teu saldo, comissões e movimentos.">
      <section className="dashKpis">
        <div className="dashKpi"><span className="dashKpiLabel">Disponível (estimado)</span><strong className="dashKpiValue">{formatKzMinor(totals.net)}</strong><span className="dashKpiHint">Vendas pagas menos comissão NGuvulo</span></div>
        <div className="dashKpi"><span className="dashKpiLabel">Pendente</span><strong className="dashKpiValue">{formatKzMinor(totals.pendingTotal)}</strong><span className="dashKpiHint">A aguardar confirmação</span></div>
        <div className="dashKpi"><span className="dashKpiLabel">Total bruto</span><strong className="dashKpiValue">{formatKzMinor(totals.gross)}</strong><span className="dashKpiHint">{totals.paidCount} venda(s) paga(s)</span></div>
      </section>

      <div className="dashGrid">
        <section className="dashCard">
          <div className="dashCardHead"><div><h2>Resumo</h2><p>Baseado nas vendas reais registadas.</p></div></div>
          <div className="reviewList">
            <div className="reviewRow"><span>Faturamento bruto</span><strong>{formatKzMinor(totals.gross)}</strong></div>
            <div className="reviewRow"><span>Comissão NGuvulo (10%)</span><strong>{formatKzMinor(totals.commission)}</strong></div>
            <div className="reviewRow"><span>Valor líquido estimado</span><strong>{formatKzMinor(totals.net)}</strong></div>
            <div className="reviewRow"><span>Saldo mínimo para saque</span><strong>{formatKzMinor(1000000)}</strong></div>
          </div>
          <p className="orderSimNote" style={{ marginTop: 14 }}><Info /> Saques e levantamentos automáticos ainda não estão ativos neste ambiente. Os valores são calculados a partir das vendas pagas.</p>
        </section>

        <section className="dashCard">
          <div className="dashCardHead"><div><h2>Movimentos</h2><p>Últimas vendas.</p></div></div>
          {loading ? <p className="accountEmptyText">A carregar...</p> : sales.length === 0 ? (
            <div className="dashEmpty"><Wallet /><p>Sem movimentos registados.</p></div>
          ) : (
            <div className="dashList">
              {sales.slice(0, 12).map((s, i) => (
                <div key={i} className="dashListRow">
                  <div><strong>{s.productTitle}</strong><p className="dashMuted">{s.orderNumber} · {new Date(s.createdAt).toLocaleDateString("pt-AO")}</p></div>
                  <div style={{ textAlign: "right" }}>
                    <strong>{formatKzMinor(s.totalMinor)}</strong>
                    <p className="dashMuted">{s.status === "PAID" ? "Pago" : "Pendente"}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}

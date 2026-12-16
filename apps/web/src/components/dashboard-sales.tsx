"use client";

import { useEffect, useState } from "react";
import { listMySales } from "@/lib/commerce-api";
import { formatKzMinor } from "@/lib/money";
import { DashboardShell } from "./dashboard-shell";
import { Store } from "./icons";

type Sale = { id: string; orderNumber: string; orderId: string; title: string; quantity: number; lineTotalMinor: number; placedAt: string; customerName: string };

export function DashboardSales() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [totalMinor, setTotalMinor] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    listMySales().then((res) => {
      if (!active) return;
      if (res.ok) { setSales(res.data.sales); setTotalMinor(res.data.totalMinor); }
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  return (
    <DashboardShell title="Vendas" subtitle="Acompanha as vendas dos teus produtos.">
      <div className="dashStats" style={{ marginBottom: 18 }}>
        <div className="dashStatCard">
          <span className="dashStatLabel">Total recebido</span>
          <strong className="dashStatValue">{formatKzMinor(totalMinor)}</strong>
          <span className="dashStatHint">em vendas pagas</span>
        </div>
        <div className="dashStatCard">
          <span className="dashStatLabel">Vendas</span>
          <strong className="dashStatValue">{sales.length}</strong>
          <span className="dashStatHint">itens vendidos</span>
        </div>
      </div>
      <section className="dashCard">
        <div className="dashCardHead">
          <div><h2>Vendas recebidas</h2><p>Produtos teus que foram comprados e pagos.</p></div>
        </div>
        {loading ? <p className="accountEmptyText">A carregar vendas...</p> : sales.length === 0 ? (
          <div className="dashEmpty"><Store /><p>Ainda não tens vendas.</p></div>
        ) : (
          <div className="dashTableWrap">
            <table className="dashTable">
              <thead><tr><th>Encomenda</th><th>Produto</th><th>Cliente</th><th>Valor</th><th>Data</th></tr></thead>
              <tbody>
                {sales.map((s) => (
                  <tr key={s.id}>
                    <td><strong>{s.orderNumber}</strong></td>
                    <td>{s.title} <span style={{color:"var(--muted)"}}>x{s.quantity}</span></td>
                    <td>{s.customerName}</td>
                    <td>{formatKzMinor(s.lineTotalMinor)}</td>
                    <td>{new Date(s.placedAt).toLocaleDateString("pt-AO")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </DashboardShell>
  );
}

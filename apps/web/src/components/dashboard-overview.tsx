"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getMe, type AuthUser } from "@/lib/auth-api";
import { getDashboardSummary, listMySales, listOrders, type DashboardSummary, type Order, orderStatusLabels } from "@/lib/commerce-api";
import { formatKzMinor } from "@/lib/money";
import { DashboardShell } from "./dashboard-shell";
import { ArrowRight, Package, Plus, ShoppingBag, Sparkles, Users } from "./icons";

type Sale = { totalMinor: number; status: string; createdAt: string; orderNumber: string; productTitle: string; buyerName?: string };

export function DashboardOverview() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);

  useEffect(() => {
    let active = true;
    async function load() {
      const [me, sum, ord, sal] = await Promise.all([getMe(), getDashboardSummary(), listOrders(), listMySales()]);
      if (!active) return;
      if (me.ok) setUser(me.data.user);
      if (sum.ok) setSummary(sum.data.summary);
      if (ord.ok) setOrders(ord.data.orders.slice(0, 5));
      if (sal.ok) setSales((sal.data.sales || []) as any);
    }
    void load();
    return () => { active = false; };
  }, []);

  const salesStats = useMemo(() => {
    const paid = sales.filter((s) => s.status === "PAID");
    const gross = paid.reduce((n, s) => n + (s.totalMinor || 0), 0);
    const avg = paid.length ? Math.round(gross / paid.length) : 0;
    return { paidCount: paid.length, gross, avg };
  }, [sales]);

  return (
    <DashboardShell title={`Olá, ${user?.name?.split(" ")[0] || "bem-vindo"}`} subtitle="Gere o teu negócio com dados reais e em tempo real.">
      <section className="dashKpis">
        <div className="dashKpi"><span className="dashKpiLabel">Vendas pagas</span><strong className="dashKpiValue">{formatKzMinor(salesStats.gross)}</strong><span className="dashKpiHint">{salesStats.paidCount} venda(s) no total</span></div>
        <div className="dashKpi"><span className="dashKpiLabel">Ticket médio</span><strong className="dashKpiValue">{formatKzMinor(salesStats.avg)}</strong><span className="dashKpiHint">Média por venda paga</span></div>
        <div className="dashKpi"><span className="dashKpiLabel">Compras</span><strong className="dashKpiValue">{summary?.ordersCount ?? 0}</strong><span className="dashKpiHint">{summary?.paidOrdersCount ?? 0} pagas · {formatKzMinor(summary?.totalSpentMinor ?? 0)}</span></div>
        <div className="dashKpi"><span className="dashKpiLabel">Produtos</span><strong className="dashKpiValue">{summary?.productsCount ?? 0}</strong><span className="dashKpiHint">{summary?.publishedProductsCount ?? 0} publicados</span></div>
      </section>

      <div className="dashGrid">
        <section className="dashCard">
          <div className="dashCardHead">
            <div>
              <h2>Vendas recentes</h2>
              <p>As últimas vendas dos teus produtos.</p>
            </div>
            <Link className="dashLink" href="/conta/vendas">Ver vendas <ArrowRight /></Link>
          </div>
          {sales.length === 0 ? (
            <div className="dashEmpty"><ShoppingBag /><p>Sem vendas no momento.</p><span className="dashMuted">Quando venderes, os dados aparecem aqui.</span></div>
          ) : (
            <div className="dashList">
              {sales.slice(0, 5).map((s, i) => (
                <div key={i} className="dashListRow">
                  <div><strong>{s.productTitle}</strong><p className="dashMuted">{s.orderNumber} · {new Date(s.createdAt).toLocaleDateString("pt-AO")}</p></div>
                  <div style={{ textAlign: "right" }}><strong>{formatKzMinor(s.totalMinor)}</strong><p className="dashMuted">{s.status === "PAID" ? "Pago" : "Pendente"}</p></div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dashCard">
          <div className="dashCardHead">
            <div>
              <h2>Ações rápidas</h2>
              <p>O que queres fazer agora?</p>
            </div>
          </div>
          <div className="dashQuickActions">
            <Link className="dashQuickAction" href="/conta/produtos/novo"><span className="dashQuickIcon"><Plus /></span><span><strong>Criar produto</strong><small>Publica algo para vender</small></span></Link>
            <Link className="dashQuickAction" href="/conta/produtos"><span className="dashQuickIcon"><Package /></span><span><strong>Meus produtos</strong><small>Gerir catálogo e estado</small></span></Link>
            <Link className="dashQuickAction" href="/conta/assistente"><span className="dashQuickIcon"><Sparkles /></span><span><strong>Assistente IA</strong><small>Ajuda para gerir o negócio</small></span></Link>
            <Link className="dashQuickAction" href="/conta/afiliados"><span className="dashQuickIcon"><Users /></span><span><strong>Afiliados</strong><small>Partilha e acompanha</small></span></Link>
          </div>
        </section>
      </div>

      <section className="dashCard" style={{ marginTop: 18 }}>
        <div className="dashCardHead">
          <div><h2>Compras recentes</h2><p>As tuas encomendas.</p></div>
          <Link className="dashLink" href="/conta/compras">Ver todas <ArrowRight /></Link>
        </div>
        {orders.length === 0 ? (
          <div className="dashEmpty"><ShoppingBag /><p>Ainda não tens compras.</p><Link className="btn btnOutline btnSmall" href="/conta/catalogo">Explorar produtos</Link></div>
        ) : (
          <ul className="orderList">
            {orders.map((order) => (
              <li key={order.id}>
                <Link className="orderRow" href={`/conta/encomendas/${order.id}`}>
                  <div className="orderRowMain">
                    <strong>{order.orderNumber}</strong>
                    <span>{order.itemCount} {order.itemCount === 1 ? "artigo" : "artigos"} · {formatKzMinor(order.totalMinor)}</span>
                  </div>
                  <span className={`orderStatus orderStatus-${order.status.toLowerCase()}`}>{orderStatusLabels[order.status]}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </DashboardShell>
  );
}

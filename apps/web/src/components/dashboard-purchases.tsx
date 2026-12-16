"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listOrders, orderStatusLabels, type Order } from "@/lib/commerce-api";
import { formatKzMinor } from "@/lib/money";
import { DashboardShell } from "./dashboard-shell";
import { ArrowRight, ShoppingBag } from "./icons";

export function DashboardPurchases() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    listOrders().then((res) => {
      if (!active) return;
      if (res.ok) setOrders(res.data.orders);
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  return (
    <DashboardShell title="Minhas compras" subtitle="Histórico de encomendas e pagamentos.">
      <section className="dashCard">
        <div className="dashCardHead">
          <div>
            <h2>Encomendas</h2>
            <p>Todas as tuas compras na NGuvulo.</p>
          </div>
        </div>
        {loading ? (
          <p className="accountEmptyText">A carregar encomendas...</p>
        ) : orders.length === 0 ? (
          <div className="dashEmpty">
            <ShoppingBag />
            <p>Ainda não fizeste nenhuma compra.</p>
            <Link className="btn btnAccent btnSmall" href="/conta/catalogo">Explorar produtos <ArrowRight /></Link>
          </div>
        ) : (
          <ul className="orderList">
            {orders.map((order) => (
              <li key={order.id}>
                <Link className="orderRow" href={`/conta/encomendas/${order.id}`}>
                  <div className="orderRowMain">
                    <strong>{order.orderNumber}</strong>
                    <span>{new Date(order.placedAt).toLocaleDateString("pt-AO")} · {order.itemCount} {order.itemCount === 1 ? "artigo" : "artigos"} · {formatKzMinor(order.totalMinor)}</span>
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

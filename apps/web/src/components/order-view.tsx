"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getOrder, orderStatusLabels, type Order } from "@/lib/commerce-api";
import { formatKzMinor } from "@/lib/money";
import { DashboardShell } from "./dashboard-shell";
import { ArrowRight, Check, Download, Info, MapPin, MonitorPlay, ShieldCheck, ShoppingBag, Ticket } from "./icons";

function formatDate(value: string | null): string {
  if (!value) return "Sem data";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Sem data";
  return new Intl.DateTimeFormat("pt-AO", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function OrderView({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setConfirmed(params.get("confirmado") === "1");
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      const result = await getOrder(orderId);
      if (!active) return;
      if (result.ok) setOrder(result.data.order);
      else setError(result.message);
      setLoading(false);
    }
    void load();
    return () => { active = false; };
  }, [orderId]);

  return (
    <DashboardShell title={order ? `Encomenda ${order.orderNumber}` : "Encomenda"} subtitle={order ? formatDate(order.placedAt) : "Detalhe da encomenda"}>
      {loading ? (
        <p className="accountEmptyText">A carregar encomenda...</p>
      ) : error || !order ? (
        <div className="accountCard accountErrorCard">
          <span className="accountSectionIcon"><Info /></span>
          <h2>Encomenda não encontrada</h2>
          <p>{error ?? "Não foi possível carregar esta encomenda."}</p>
          <div className="accountErrorActions">
            <Link className="btn btnAccent" href="/conta/compras">Ver compras</Link>
            <Link className="btn btnOutline" href="/conta/catalogo">Voltar à loja</Link>
          </div>
        </div>
      ) : (
        <>
          {confirmed && order.status === "PAID" ? (
            <div className="orderSuccessBanner" role="status" style={{ marginBottom: 18 }}>
              <span className="orderSuccessIcon"><Check /></span>
              <div>
                <strong>Compra concluída com sucesso</strong>
                <p>A tua encomenda foi registada e o pagamento foi confirmado.</p>
              </div>
            </div>
          ) : null}

          <div className="dashGrid">
            <section className="dashCard">
              <div className="dashCardHead">
                <div><h2>Produtos</h2><p>{order.itemCount} {order.itemCount === 1 ? "artigo" : "artigos"}</p></div>
                <span className={`orderStatus orderStatus-${order.status.toLowerCase()}`}>{orderStatusLabels[order.status]}</span>
              </div>
              <ul className="checkoutItems">
                {order.items.map((item) => (
                  <li key={item.id} className="checkoutItem">
                    <div className="checkoutItemMedia">
                      <Image src={item.image} alt={item.title} fill sizes="72px" className="checkoutItemImg" />
                    </div>
                    <div className="checkoutItemBody">
                      <strong>{item.title}</strong>
                      <span>{item.typeLabel} · Qtd. {item.quantity}</span>
                      <span className="orderItemDelivery">{item.delivery}</span>
                    </div>
                    <span className="checkoutItemPrice">{formatKzMinor(item.lineTotalMinor)}</span>
                  </li>
                ))}
              </ul>
              <div className="checkoutTotals">
                <div className="checkoutTotalRow"><span>Subtotal</span><strong>{formatKzMinor(order.subtotalMinor)}</strong></div>
                <div className="checkoutTotalRow isMain"><span>Total</span><strong>{formatKzMinor(order.totalMinor)}</strong></div>
              </div>
            </section>

            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <section className="dashCard">
                <div className="dashCardHead"><div><h2>Pagamento</h2><p>Detalhes da transação.</p></div></div>
                <dl className="orderDetails">
                  <div><dt>Método</dt><dd>{order.paymentMethodLabel}</dd></div>
                  <div><dt>Estado</dt><dd>{orderStatusLabels[order.status]}</dd></div>
                  <div><dt>Referência</dt><dd>{order.payment?.reference ?? "Pendente"}</dd></div>
                  <div><dt>Confirmado em</dt><dd>{formatDate(order.paidAt)}</dd></div>
                </dl>
                {order.payment?.simulated ? <p className="orderSimNote"><Info /> Pagamento registado em modo de demonstração (sem cobrança real).</p> : null}
              </section>

              <section className="dashCard">
                <div className="dashCardHead"><div><h2>{order.delivery ? "Entrega" : "Acesso"}</h2><p>{order.delivery ? "Morada indicada para a entrega." : "Produtos digitais associados a esta conta."}</p></div></div>
                {order.delivery ? (
                  <dl className="orderDetails">
                    <div><dt>Destinatário</dt><dd>{order.delivery.name}</dd></div>
                    <div><dt>Telefone</dt><dd>{order.delivery.phone}</dd></div>
                    <div><dt>Localidade</dt><dd>{[order.delivery.city, order.delivery.province].filter(Boolean).join(", ")}</dd></div>
                    <div><dt>Endereço</dt><dd>{order.delivery.address1}{order.delivery.address2 ? ` (${order.delivery.address2})` : ""}</dd></div>
                  </dl>
                ) : null}

                {order.status !== "PAID" ? (
                  <p className="accountEmptyText">Os acessos digitais ficam disponíveis na tua conta após a confirmação do pagamento.</p>
                ) : (
                  <div className="orderAccessList">
                    {order.items.map((item) => {
                      const hasFile = Boolean(item.digitalFileUrl);
                      const hasYoutube = Array.isArray(item.youtubeLinks) && item.youtubeLinks.length > 0;
                      const isEvent = item.productType === "EVENT";
                      const isPhysical = item.productType === "PHYSICAL_BOOK";
                      if (!hasFile && !hasYoutube && !isEvent && !isPhysical) {
                        return (
                          <div key={item.id} className="orderAccessItem">
                            <div className="orderAccessHead">
                              <strong>{item.title}</strong>
                              <span className="typeBadge">{item.typeLabel}</span>
                            </div>
                            <p className="accountEmptyText" style={{ margin: 0 }}>Acesso confirmado. O vendedor poderá disponibilizar materiais adicionais nesta encomenda.</p>
                          </div>
                        );
                      }
                      return (
                        <div key={item.id} className="orderAccessItem">
                          <div className="orderAccessHead">
                            <strong>{item.title}</strong>
                            <span className="typeBadge">{item.typeLabel}</span>
                          </div>
                          {isPhysical ? (
                            <p className="accountEmptyText" style={{ margin: 0 }}>Livro físico confirmado. A entrega será tratada com os dados indicados.</p>
                          ) : null}
                          {isEvent ? (
                            <div className="orderAccessMeta">
                              <span className="orderAccessPill"><Ticket /> Bilhete confirmado</span>
                              <p className="accountEmptyText" style={{ margin: 0 }}>Referência da encomenda: <strong>{order.orderNumber}</strong>. Apresenta esta referência no acesso ao evento.</p>
                            </div>
                          ) : null}
                          {hasFile ? (
                            <a className="btn btnOutline btnSmall" href={item.digitalFileUrl || "#"} target="_blank" rel="noreferrer">
                              <Download /> {item.digitalFileName ? `Baixar ${item.digitalFileName}` : "Baixar ficheiro"}
                            </a>
                          ) : null}
                          {hasYoutube ? (
                            <div className="orderAccessLinks">
                              {item.youtubeLinks!.map((link, index) => (
                                <a key={`${item.id}-yt-${index}`} className="orderAccessLink" href={link} target="_blank" rel="noreferrer">
                                  <MonitorPlay /> Aula / vídeo {index + 1}
                                </a>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <div className="orderActions">
                <Link className="btn btnOutline" href="/conta/compras">Ver compras</Link>
                <Link className="btn btnAccent" href="/conta/catalogo">Continuar a comprar <ArrowRight /></Link>
              </div>
            </div>
          </div>
        </>
      )}
    </DashboardShell>
  );
}

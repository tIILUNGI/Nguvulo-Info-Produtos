"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { archiveMyProduct, deleteMyProduct, listMyProducts, purgeMyTrash, restoreMyProduct, updateMyProduct, type SellerProduct } from "@/lib/commerce-api";
import { formatKzMinor } from "@/lib/money";
import { DashboardShell } from "./dashboard-shell";
import { ArrowRight, Package, Plus, Trash } from "./icons";

const statusLabels: Record<string, string> = {
  DRAFT: "Rascunho",
  PENDING_REVIEW: "Em revisão",
  PUBLISHED: "Publicado",
  REJECTED: "Rejeitado",
  ARCHIVED: "Arquivado",
  SUSPENDED: "Suspenso",
};

type Tab = "active" | "archived" | "trash";

export function DashboardProducts() {
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("active");

  async function load(nextTab: Tab = tab) {
    setLoading(true);
    const res = await listMyProducts(nextTab);
    if (res.ok) setProducts(res.data.products);
    setLoading(false);
  }

  useEffect(() => { void load(tab); }, [tab]);

  async function togglePublish(product: SellerProduct) {
    setBusyId(product.id);
    const nextStatus = product.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    const res = await updateMyProduct(product.id, { status: nextStatus });
    if (res.ok) await load();
    setBusyId(null);
  }

  async function archive(product: SellerProduct) {
    if (!window.confirm(`Arquivar "${product.title}"? Podes restaurar depois.`)) return;
    setBusyId(product.id);
    const res = await archiveMyProduct(product.id);
    if (res.ok) await load();
    setBusyId(null);
  }

  async function remove(product: SellerProduct) {
    if (!window.confirm(`Mover "${product.title}" para a lixeira? Será eliminado definitivamente após 30 dias.`)) return;
    setBusyId(product.id);
    const res = await deleteMyProduct(product.id);
    if (res.ok) await load();
    setBusyId(null);
  }

  async function restore(product: SellerProduct) {
    setBusyId(product.id);
    const res = await restoreMyProduct(product.id);
    if (res.ok) await load();
    setBusyId(null);
  }

  async function emptyTrash() {
    if (!window.confirm("Limpar a lixeira agora? Os produtos com mais de 30 dias serão eliminados definitivamente.")) return;
    await purgeMyTrash();
    await load();
  }

  const title = tab === "active" ? "Produtos" : tab === "archived" ? "Produtos arquivados" : "Lixeira";

  return (
    <DashboardShell title="Meus produtos" subtitle="Cria e gere os produtos que queres vender.">
      <section className="dashCard">
        <div className="dashCardHead">
          <div>
            <h2>{title}</h2>
            <p>{tab === "trash" ? "Itens na lixeira são eliminados definitivamente após 30 dias." : "Os teus produtos no marketplace."}</p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {tab === "trash" ? <button type="button" className="btn btnOutline btnSmall" onClick={emptyTrash}><Trash /> Limpar lixeira</button> : null}
            <Link className="btn btnAccent btnSmall" href="/conta/produtos/novo"><Plus /> Novo produto</Link>
          </div>
        </div>

        <div className="dashTabs" style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
          <button type="button" className={`btn btnSmall ${tab === "active" ? "btnAccent" : "btnOutline"}`} onClick={() => setTab("active")}>Ativos</button>
          <button type="button" className={`btn btnSmall ${tab === "archived" ? "btnAccent" : "btnOutline"}`} onClick={() => setTab("archived")}>Arquivados</button>
          <button type="button" className={`btn btnSmall ${tab === "trash" ? "btnAccent" : "btnOutline"}`} onClick={() => setTab("trash")}>Lixeira</button>
        </div>

        {loading ? (
          <p className="accountEmptyText">A carregar produtos...</p>
        ) : products.length === 0 ? (
          <div className="dashEmpty">
            <Package />
            <p>{tab === "active" ? "Ainda não criaste produtos." : tab === "archived" ? "Nenhum produto arquivado." : "A lixeira está vazia."}</p>
            {tab === "active" ? <Link className="btn btnAccent btnSmall" href="/conta/produtos/novo">Criar primeiro produto <ArrowRight /></Link> : null}
          </div>
        ) : (
          <div className="dashTableWrap">
            <table className="dashTable">
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Categoria</th>
                  <th>Preço</th>
                  <th>Estado</th>
                  <th>Ação</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="dashProductCell">
                        <strong>{p.title}</strong>
                        <span>{p.type}</span>
                      </div>
                    </td>
                    <td>{p.category.name}</td>
                    <td>{formatKzMinor(p.priceMinor)}</td>
                    <td>
                      <span className={`orderStatus orderStatus-${p.status === "PUBLISHED" ? "paid" : "pending_payment"}`}>
                        {tab === "trash" ? "Na lixeira" : (statusLabels[p.status] || p.status)}
                      </span>
                    </td>
                    <td>
                      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                        {tab === "trash" ? (
                          <button type="button" className="btn btnOutline btnSmall" disabled={busyId === p.id} onClick={() => restore(p)}>Restaurar</button>
                        ) : (
                          <>
                            <Link className="btn btnOutline btnSmall" href={`/conta/produtos/${p.id}`}>Editar</Link>
                            {tab === "active" ? <button type="button" className="btn btnOutline btnSmall" disabled={busyId === p.id} onClick={() => togglePublish(p)}>{busyId === p.id ? "..." : p.status === "PUBLISHED" ? "Despublicar" : "Publicar"}</button> : null}
                            <button type="button" className="btn btnOutline btnSmall" disabled={busyId === p.id} onClick={() => archive(p)}>Arquivar</button>
                            <button type="button" className="btn btnOutline btnSmall" disabled={busyId === p.id} onClick={() => remove(p)}>Eliminar</button>
                            {tab === "archived" ? <button type="button" className="btn btnOutline btnSmall" disabled={busyId === p.id} onClick={() => restore(p)}>Restaurar</button> : null}
                          </>
                        )}
                      </div>
                    </td>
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

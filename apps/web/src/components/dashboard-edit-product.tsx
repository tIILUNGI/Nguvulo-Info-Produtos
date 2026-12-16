"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { deleteMyProduct, getMyProduct, listCategories, updateMyProduct, uploadFile } from "@/lib/commerce-api";
import { DashboardShell } from "./dashboard-shell";
import { Check, X } from "./icons";

const TYPES = [
  { value: "COURSE", label: "Curso" },
  { value: "EBOOK", label: "E-book" },
  { value: "PHYSICAL_BOOK", label: "Livro físico" },
  { value: "EVENT", label: "Evento / ingresso" },
  { value: "SERVICE", label: "Serviço" },
  { value: "DIGITAL_DOWNLOAD", label: "Download digital" },
  { value: "MEMBERSHIP", label: "Subscrição" },
];

export function DashboardEditProduct({ productId }: { productId: string }) {
  const router = useRouter();
  const [categories, setCategories] = useState<Array<{ id: string; name: string; slug: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("COURSE");
  const [categorySlug, setCategorySlug] = useState("");
  const [priceKz, setPriceKz] = useState("");
  const [image, setImage] = useState("");
  const [status, setStatus] = useState("DRAFT");
  const [digitalFileUrl, setDigitalFileUrl] = useState("");
  const [digitalFileName, setDigitalFileName] = useState("");
  const [youtubeLinks, setYoutubeLinks] = useState<string[]>([""]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([getMyProduct(productId), listCategories()]).then(([pRes, cRes]) => {
      if (!active) return;
      if (cRes.ok) setCategories(cRes.data.categories);
      if (pRes.ok) {
        const p: any = pRes.data.product;
        setTitle(p.title || ""); setShortDescription(p.shortDescription || ""); setDescription(p.description || "");
        setType(p.type || "COURSE"); setCategorySlug(p.category?.slug || ""); setPriceKz(String(Math.round((p.priceMinor || 0) / 100))); setImage(p.image || ""); setStatus(p.status || "DRAFT");
        // metadata fields may come back as top-level in our API shape only as image; keep simple
        setDigitalFileUrl(p.digitalFileUrl || "");
        setDigitalFileName(p.digitalFileName || "");
        setYoutubeLinks(Array.isArray(p.youtubeLinks) && p.youtubeLinks.length ? p.youtubeLinks : [""]);
      } else {
        setError((pRes as any).message);
      }
      setLoading(false);
    });
    return () => { active = false; };
  }, [productId]);

  async function handleUpload(file: File) {
    setUploading("file"); setError(null);
    const res = await uploadFile(file);
    setUploading(null);
    if (!res.ok) { setError(res.message); return; }
    setDigitalFileUrl(res.data.file.url); setDigitalFileName(res.data.file.originalName);
  }

  function setYoutubeAt(i: number, value: string) { setYoutubeLinks((prev) => prev.map((v, idx) => idx === i ? value : v)); }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null); setOk(null); setSaving(true);
    const cleanYoutube = youtubeLinks.map((l) => l.trim()).filter(Boolean);
    const res = await updateMyProduct(productId, {
      title: title.trim(),
      shortDescription: shortDescription.trim(),
      description: description.trim(),
      type,
      categorySlug,
      priceKz: Math.round(Number(priceKz) || 0),
      image: image.trim(),
      status,
      digitalFileUrl,
      digitalFileName,
      youtubeLinks: cleanYoutube,
    } as any);
    setSaving(false);
    if (!res.ok) { setError((res as any).message); return; }
    setOk("Produto atualizado.");
  }

  async function onDelete() {
    if (!confirm("Remover/arquivar este produto?")) return;
    setSaving(true);
    const res = await deleteMyProduct(productId);
    setSaving(false);
    if (!res.ok) { setError((res as any).message); return; }
    router.push("/conta/produtos");
  }

  return (
    <DashboardShell title="Editar produto" subtitle="Atualiza as informações do teu produto.">
      <section className="dashCard">
        {loading ? <p className="accountEmptyText">A carregar...</p> : (
          <form className="dashForm" onSubmit={onSubmit}>
            <div className="dashFormGrid">
              <div className="field"><label htmlFor="p-title">Título</label><div className="inputWrap"><input id="p-title" value={title} onChange={(e) => setTitle(e.target.value)} /></div></div>
              <div className="field"><label htmlFor="p-price">Preço (Kz)</label><div className="inputWrap"><input id="p-price" type="number" min={0} value={priceKz} onChange={(e) => setPriceKz(e.target.value)} /></div></div>
              <div className="field"><label htmlFor="p-type">Tipo</label><div className="inputWrap"><select id="p-type" value={type} onChange={(e) => setType(e.target.value)} className="dashSelect">{TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></div></div>
              <div className="field"><label htmlFor="p-cat">Categoria</label><div className="inputWrap"><select id="p-cat" value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)} className="dashSelect">{categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}</select></div></div>
              <div className="field"><label htmlFor="p-status">Estado</label><div className="inputWrap"><select id="p-status" value={status} onChange={(e) => setStatus(e.target.value)} className="dashSelect"><option value="DRAFT">Rascunho</option><option value="PUBLISHED">Publicado</option><option value="ARCHIVED">Arquivado</option></select></div></div>
              <div className="field"><label htmlFor="p-image">Imagem (URL)</label><div className="inputWrap"><input id="p-image" value={image} onChange={(e) => setImage(e.target.value)} /></div></div>
              <div className="field dashFieldFull"><label htmlFor="p-short">Descrição curta</label><div className="inputWrap"><input id="p-short" value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} maxLength={280} /></div></div>
              <div className="field dashFieldFull"><label htmlFor="p-desc">Descrição completa</label><textarea id="p-desc" className="dashTextarea" value={description} onChange={(e) => setDescription(e.target.value)} rows={6} maxLength={5000} /></div>
              <div className="field dashFieldFull"><label htmlFor="p-file">Ficheiro do produto (upload)</label><input id="p-file" type="file" className="dashFileInput" onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleUpload(f); }} /><span className="dashHelp">{uploading ? "A enviar..." : digitalFileName ? `Ficheiro: ${digitalFileName}` : (digitalFileUrl ? `Ficheiro: ${digitalFileUrl}` : "PDF, EPUB, ZIP, vídeo, áudio ou documento.")}</span></div>
              {type === "COURSE" ? (
                <div className="field dashFieldFull">
                  <label>Links do YouTube</label>
                  <div className="dashLinks">
                    {youtubeLinks.map((link, i) => (
                      <div className="dashLinkRow" key={i}>
                        <div className="inputWrap" style={{ flex: 1 }}><input value={link} onChange={(e) => setYoutubeAt(i, e.target.value)} placeholder="https://www.youtube.com/watch?v=..." /></div>
                        {youtubeLinks.length > 1 ? <button type="button" className="btn btnOutline btnSmall" onClick={() => setYoutubeLinks((p) => p.filter((_, idx) => idx !== i))}>Remover</button> : null}
                      </div>
                    ))}
                    <button type="button" className="btn btnOutline btnSmall" onClick={() => setYoutubeLinks((p) => [...p, ""])}>Adicionar link</button>
                  </div>
                </div>
              ) : null}
            </div>
            {error ? <div className="authStatus isError" role="alert"><span className="authStatusIcon"><X /></span><p>{error}</p></div> : null}
            {ok ? <div className="authStatus isSuccess" role="status"><span className="authStatusIcon"><Check /></span><p>{ok}</p></div> : null}
            <div className="dashFormActions">
              <button type="submit" className="btn btnAccent" disabled={saving || !!uploading}>{saving ? "A guardar..." : "Guardar alterações"}</button>
              <button type="button" className="btn btnOutline" disabled={saving} onClick={onDelete}>Remover / arquivar</button>
            </div>
          </form>
        )}
      </section>
    </DashboardShell>
  );
}

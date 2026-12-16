"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createMyProduct, listCategories, uploadFile } from "@/lib/commerce-api";
import { formatKzMinor } from "@/lib/money";
import { DashboardShell } from "./dashboard-shell";
import { ArrowRight, Check, X } from "./icons";

type ProductType = "COURSE" | "EBOOK" | "PHYSICAL_BOOK" | "EVENT" | "SERVICE" | "DIGITAL_DOWNLOAD" | "MEMBERSHIP";

const TYPE_CONFIG: Record<ProductType, { label: string; hint: string; deliveryPlaceholder: string; fileLabel: string; fileHelp: string; showFile: boolean; showYoutube: boolean; showStock: boolean; showPreview: boolean; fileRequired: boolean; }> = {
  COURSE: { label: "Curso", hint: "Aulas, módulos e acesso por link ou ficheiro.", deliveryPlaceholder: "Acesso digital imediato", fileLabel: "Materiais do curso (upload opcional)", fileHelp: "ZIP, PDF, vídeo ou áudio. Podes combinar com links do YouTube.", showFile: true, showYoutube: true, showStock: false, showPreview: true, fileRequired: false },
  EBOOK: { label: "E-book", hint: "Livro digital para download.", deliveryPlaceholder: "Download imediato após pagamento", fileLabel: "Ficheiro do e-book (obrigatório)", fileHelp: "PDF, EPUB ou ZIP.", showFile: true, showYoutube: false, showStock: false, showPreview: true, fileRequired: true },
  PHYSICAL_BOOK: { label: "Livro físico", hint: "Livro impresso com entrega.", deliveryPlaceholder: "Envio a combinar", fileLabel: "Amostra / ficheiro (opcional)", fileHelp: "Opcional: PDF de amostra.", showFile: true, showYoutube: false, showStock: true, showPreview: false, fileRequired: false },
  EVENT: { label: "Evento / ingresso", hint: "Bilhete, workshop ou encontro.", deliveryPlaceholder: "Confirmação por email / WhatsApp", fileLabel: "Programa / material (opcional)", fileHelp: "Opcional: PDF ou imagem.", showFile: true, showYoutube: false, showStock: true, showPreview: false, fileRequired: false },
  SERVICE: { label: "Serviço", hint: "Serviço profissional ou consultoria.", deliveryPlaceholder: "Agendamento após confirmação", fileLabel: "Documento de apoio (opcional)", fileHelp: "Opcional: portfólio ou PDF.", showFile: true, showYoutube: false, showStock: false, showPreview: false, fileRequired: false },
  DIGITAL_DOWNLOAD: { label: "Download digital", hint: "Ficheiros, templates, packs.", deliveryPlaceholder: "Download imediato após pagamento", fileLabel: "Ficheiro principal (obrigatório)", fileHelp: "ZIP, PDF, áudio, vídeo ou documento.", showFile: true, showYoutube: false, showStock: false, showPreview: true, fileRequired: true },
  MEMBERSHIP: { label: "Subscrição", hint: "Acesso recorrente ou comunidade.", deliveryPlaceholder: "Acesso após confirmação", fileLabel: "Material de boas-vindas (opcional)", fileHelp: "Opcional: PDF ou vídeo.", showFile: true, showYoutube: false, showStock: false, showPreview: false, fileRequired: false },
};

const TYPE_ORDER: ProductType[] = ["COURSE", "EBOOK", "PHYSICAL_BOOK", "EVENT", "SERVICE", "DIGITAL_DOWNLOAD", "MEMBERSHIP"];
const STEPS = ["Tipo", "Informações", "Conteúdo", "Revisão"];

export function DashboardNewProduct() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [categories, setCategories] = useState<Array<{ id: string; name: string; slug: string }>>([]);
  const [title, setTitle] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<ProductType>("COURSE");
  const [categorySlug, setCategorySlug] = useState("");
  const [requestedCategory, setRequestedCategory] = useState<string | null>(null);
  const [priceKz, setPriceKz] = useState("");
  const [image, setImage] = useState("");
  const [digitalFileUrl, setDigitalFileUrl] = useState("");
  const [digitalFileName, setDigitalFileName] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [delivery, setDelivery] = useState("");
  const [stock, setStock] = useState("");
  const [youtubeLinks, setYoutubeLinks] = useState<string[]>([""]);
  const [ticketTypes, setTicketTypes] = useState<Array<{name:string; priceKz:string; quantity:string}>>([{name:"Entrada geral", priceKz:"", quantity:""}]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  const cfg = TYPE_CONFIG[type];
  const selectedCategory = categories.find((c) => c.slug === categorySlug);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedType = params.get("type") as ProductType | null;
    if (requestedType && TYPE_ORDER.includes(requestedType)) setType(requestedType);
    const requestedCategory = params.get("category");
    if (requestedCategory) setRequestedCategory(requestedCategory);
  }, []);

  useEffect(() => {
    listCategories().then((res) => {
      if (res.ok) { setCategories(res.data.categories); if (res.data.categories[0]) setCategorySlug((current) => current || res.data.categories[0].slug); }
    });
  }, []);

  useEffect(() => {
    if (!requestedCategory || categories.length === 0) return;
    if (categories.some((c) => c.slug === requestedCategory)) setCategorySlug(requestedCategory);
  }, [requestedCategory, categories]);

  useEffect(() => { if (!delivery.trim()) setDelivery(cfg.deliveryPlaceholder); }, [type]); // eslint-disable-line

  async function handleUpload(file: File, target: "cover" | "digital" | "preview") {
    setUploading(target); setUploadProgress(0); setError(null);
    const res = await uploadFile(file, (pct) => setUploadProgress(pct));
    setUploading(null);
    if (!res.ok) { setError(res.message); return; }
    if (target === "cover") setImage(res.data.file.url);
    if (target === "digital") { setDigitalFileUrl(res.data.file.url); setDigitalFileName(res.data.file.originalName); }
    if (target === "preview") setPreviewUrl(res.data.file.url);
  }

  function setYoutubeAt(i: number, value: string) { setYoutubeLinks((prev) => prev.map((v, idx) => idx === i ? value : v)); }
  const cleanYoutube = youtubeLinks.map((l) => l.trim()).filter(Boolean);

  function validateStep(s: number): string | null {
    if (s === 0) return null;
    if (s === 1) {
      if (!title.trim()) return "Indica o título do produto.";
      if (!shortDescription.trim() || shortDescription.trim().length < 10) return "A descrição curta deve ter pelo menos 10 caracteres.";
      if (!description.trim() || description.trim().length < 20) return "A descrição completa deve ter pelo menos 20 caracteres.";
      if (!categorySlug) return "Seleciona uma categoria.";
      const price = Number(priceKz);
      if (!Number.isFinite(price) || price < 0) return "Indica um preço válido.";
      return null;
    }
    if (s === 2) {
      if (cfg.fileRequired && !digitalFileUrl) return "Faz upload do ficheiro principal deste tipo de produto.";
      if (type === "PHYSICAL_BOOK" && !image) return "Adiciona a imagem/capa do livro físico.";
      if (type === "COURSE" && cleanYoutube.length === 0 && !digitalFileUrl) return "Para cursos, adiciona pelo menos um link do YouTube ou faz upload do conteúdo.";
      return null;
    }
    return null;
  }

  function goNext() {
    const msg = validateStep(step);
    if (msg) { setError(msg); return; }
    setError(null);
    setStep((s) => Math.min(3, s + 1));
  }
  function goBack() { setError(null); setStep((s) => Math.max(0, s - 1)); }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const m1 = validateStep(1); const m2 = validateStep(2);
    if (m1 || m2) { setError(m1 || m2); setStep(m1 ? 1 : 2); return; }
    setError(null); setOk(false); setSaving(true);
    const res = await createMyProduct({
      title: title.trim(), shortDescription: shortDescription.trim(), description: description.trim(), type, categorySlug,
      priceKz: Math.round(Number(priceKz)), ...(image.trim() ? { image: image.trim() } : {}), ...(digitalFileUrl ? { digitalFileUrl, digitalFileName } : {}), ...(previewUrl ? { previewUrl } : {}), ...(delivery.trim() ? { delivery: delivery.trim() } : {}), ...(cleanYoutube.length ? { youtubeLinks: cleanYoutube } : {}), ...(stock ? { stock: Math.max(0, parseInt(stock, 10) || 0) } : {}),
    } as any);
    setSaving(false);
    if (!res.ok) { setError(res.message); return; }
    setOk(true);
    setTimeout(() => router.push("/conta/produtos"), 700);
  }

  const baseMinor = Number.isFinite(Number(priceKz)) ? Math.max(0, Math.round(Number(priceKz) * 100)) : 0;
  const commissionMinor = Math.round(baseMinor * 0.1);
  const previewPrice = baseMinor + commissionMinor;

  return (
    <DashboardShell title="Novo produto" subtitle="Cria um produto completo, adaptado ao tipo que queres vender.">
      <div className="wizardLayout">
        <form className="dashForm" onSubmit={onSubmit}>
          <div className="wizardSteps" aria-label="Passos">
            {STEPS.map((label, i) => (
              <button key={label} type="button" className={`wizardStep ${i === step ? "isActive" : ""} ${i < step ? "isDone" : ""}`} onClick={() => { if (i < step) { setError(null); setStep(i); } }}>
                <span className="wizardStepNum">{i < step ? <Check /> : i + 1}</span>
                <span className="wizardStepLabel">{label}</span>
              </button>
            ))}
          </div>

          {step === 0 ? (
            <section className="dashCard">
              <div className="dashCardHead"><div><h2>Que tipo de produto queres vender?</h2><p>O formulário adapta-se ao tipo selecionado.</p></div></div>
              <div className="typePicker">
                {TYPE_ORDER.map((t) => (
                  <button key={t} type="button" className={`typePick ${type === t ? "isSelected" : ""}`} onClick={() => { setType(t); setError(null); }}>
                    <strong>{TYPE_CONFIG[t].label}</strong>
                    <span>{TYPE_CONFIG[t].hint}</span>
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          {step === 1 ? (
            <section className="dashCard">
              <div className="dashCardHead"><div><h2>Informações do produto</h2><p>Detalhes que o cliente vai ver.</p></div><span className="typeBadge">{cfg.label}</span></div>
              <div className="dashFormGrid">
                <div className="field dashFieldFull"><label htmlFor="p-title">Título do produto</label><div className="inputWrap"><input id="p-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={type === "EVENT" ? "Ex.: Workshop de Fotografia em Luanda" : type === "PHYSICAL_BOOK" ? "Ex.: Manual de Gestão Financeira" : "Ex.: Curso de Marketing Digital"} maxLength={120} /></div></div>
                <div className="field"><label htmlFor="p-cat">Categoria</label><div className="inputWrap"><select id="p-cat" value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)} className="dashSelect">{categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}</select></div></div>
                <div className="field">
                  <label htmlFor="p-price">O teu preço (Kz)</label>
                  <div className="inputWrap"><input id="p-price" type="number" min={0} value={priceKz} onChange={(e) => setPriceKz(e.target.value)} placeholder="24900" /></div>
                  <span className="dashHelp">A este valor será adicionada a comissão NGuvulo de 10%.</span>
                  {baseMinor > 0 ? (
                    <div className="priceBreakdown">
                      <div><span>O teu preço</span><strong>{formatKzMinor(baseMinor)}</strong></div>
                      <div><span>Comissão NGuvulo (10%)</span><strong>{formatKzMinor(commissionMinor)}</strong></div>
                      <div className="isTotal"><span>Preço final</span><strong>{formatKzMinor(previewPrice)}</strong></div>
                    </div>
                  ) : null}
                </div>
                {cfg.showStock ? <div className="field"><label htmlFor="p-stock">{type === "EVENT" ? "Vagas / bilhetes" : "Stock disponível"}</label><div className="inputWrap"><input id="p-stock" type="number" min={0} value={stock} onChange={(e) => setStock(e.target.value)} placeholder="Ex.: 50" /></div></div> : null}
                <div className="field"><label htmlFor="p-delivery">{type === "PHYSICAL_BOOK" ? "Entrega" : "Entrega / acesso"}</label><div className="inputWrap"><input id="p-delivery" value={delivery} onChange={(e) => setDelivery(e.target.value)} placeholder={cfg.deliveryPlaceholder} /></div></div>
                <div className="field dashFieldFull"><label htmlFor="p-short">Descrição curta</label><div className="inputWrap"><input id="p-short" value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} placeholder="Uma frase clara sobre o valor do produto" maxLength={280} /></div></div>
                <div className="field dashFieldFull"><label htmlFor="p-desc">Descrição completa</label><textarea id="p-desc" className="dashTextarea" value={description} onChange={(e) => setDescription(e.target.value)} placeholder={type === "COURSE" ? "O que o aluno vai aprender, módulos, duração e formato." : type === "EVENT" ? "Data, local, programa e o que está incluído." : "O que o comprador vai receber, para quem é e como funciona."} rows={6} maxLength={5000} /></div>
              </div>
            </section>
          ) : null}

          {step === 2 ? (
            <section className="dashCard">
              <div className="dashCardHead"><div><h2>Conteúdo e ficheiros</h2><p>{cfg.hint}</p></div><span className="typeBadge">{cfg.label}</span></div>
              <div className="dashFormGrid">
                <div className="field">
                  <label htmlFor="p-cover">Imagem de capa (upload)</label>
                  <input id="p-cover" type="file" accept="image/*" className="dashFileInput" onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleUpload(f, "cover"); }} />
                  <span className="dashHelp">{uploading === "cover" ? `A enviar imagem... ${uploadProgress}%` : image ? `Imagem carregada: ${image}` : "JPG, PNG ou WEBP."}</span>
                </div>
                <div className="field">
                  <label htmlFor="p-image-url">Ou URL da imagem</label>
                  <div className="inputWrap"><input id="p-image-url" value={image} onChange={(e) => setImage(e.target.value)} placeholder="/images/prod-design.jpg ou https://..." /></div>
                </div>

                {cfg.showFile ? (
                  <div className="field dashFieldFull">
                    <label htmlFor="p-file">{cfg.fileLabel}{cfg.fileRequired ? " *" : ""}</label>
                    <input id="p-file" type="file" accept=".pdf,.epub,.zip,.mp4,.mov,.m4v,.webm,.mp3,.wav,.m4a,.doc,.docx,.ppt,.pptx,.xls,.xlsx" className="dashFileInput" onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleUpload(f, "digital"); }} />
                    <span className="dashHelp">{uploading === "digital" ? `A enviar ficheiro... ${uploadProgress}%` : digitalFileName ? `Ficheiro: ${digitalFileName}` : cfg.fileHelp}</span>
                  </div>
                ) : null}

                {type === "EVENT" ? (
                  <div className="field dashFieldFull">
                    <label>Tipos de bilhete / opções</label>
                    <div className="dashLinks">
                      {ticketTypes.map((t, i) => (
                        <div className="dashLinkRow" key={i}>
                          <div className="inputWrap" style={{flex:2}}><input value={t.name} onChange={(e)=>setTicketTypes(p=>p.map((x,idx)=>idx===i?{...x,name:e.target.value}:x))} placeholder="Nome (ex.: VIP, Normal)" /></div>
                          <div className="inputWrap" style={{flex:1}}><input type="number" min={0} value={t.priceKz} onChange={(e)=>setTicketTypes(p=>p.map((x,idx)=>idx===i?{...x,priceKz:e.target.value}:x))} placeholder="Preço Kz" /></div>
                          <div className="inputWrap" style={{flex:1}}><input type="number" min={0} value={t.quantity} onChange={(e)=>setTicketTypes(p=>p.map((x,idx)=>idx===i?{...x,quantity:e.target.value}:x))} placeholder="Qtd" /></div>
                          {ticketTypes.length > 1 ? <button type="button" className="btn btnOutline btnSmall" onClick={()=>setTicketTypes(p=>p.filter((_,idx)=>idx!==i))}>Remover</button> : null}
                        </div>
                      ))}
                      <button type="button" className="btn btnOutline btnSmall" onClick={()=>setTicketTypes(p=>[...p,{name:"",priceKz:"",quantity:""}])}>Adicionar tipo de bilhete</button>
                    </div>
                    <span className="dashHelp">Cria vários tipos de bilhete (ex.: Normal, VIP) com preço e quantidade.</span>
                  </div>
                ) : null}

                {cfg.showYoutube ? (
                  <div className="field dashFieldFull">
                    <label>Links do YouTube (aulas / módulos)</label>
                    <div className="dashLinks">
                      {youtubeLinks.map((link, i) => (
                        <div className="dashLinkRow" key={i}>
                          <div className="inputWrap" style={{ flex: 1 }}><input value={link} onChange={(e) => setYoutubeAt(i, e.target.value)} placeholder="https://www.youtube.com/watch?v=..." /></div>
                          {youtubeLinks.length > 1 ? <button type="button" className="btn btnOutline btnSmall" onClick={() => setYoutubeLinks((p) => p.filter((_, idx) => idx !== i))}>Remover</button> : null}
                        </div>
                      ))}
                      <button type="button" className="btn btnOutline btnSmall" onClick={() => setYoutubeLinks((p) => [...p, ""])}>Adicionar link</button>
                    </div>
                    <span className="dashHelp">Adiciona as aulas por link do YouTube. Podes também carregar ficheiros.</span>
                  </div>
                ) : null}

                {cfg.showPreview ? (
                  <div className="field dashFieldFull">
                    <label htmlFor="p-preview">Prévia / amostra (opcional)</label>
                    <input id="p-preview" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.mp4,.mp3" className="dashFileInput" onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleUpload(f, "preview"); }} />
                    <span className="dashHelp">{uploading === "preview" ? `A enviar prévia... ${uploadProgress}%` : previewUrl ? `Prévia carregada: ${previewUrl}` : "Opcional: uma amostra grátis para o cliente."}</span>
                  </div>
                ) : null}
              </div>
            </section>
          ) : null}

          {step === 3 ? (
            <section className="dashCard">
              <div className="dashCardHead"><div><h2>Revisão</h2><p>Confirma os detalhes antes de criar o produto.</p></div><span className="typeBadge">{cfg.label}</span></div>
              <div className="reviewGrid">
                <div className="reviewList">
                  <div className="reviewRow"><span>Título</span><strong>{title || "—"}</strong></div>
                  <div className="reviewRow"><span>Categoria</span><strong>{selectedCategory?.name || "—"}</strong></div>
                  <div className="reviewRow"><span>O teu preço</span><strong>{formatKzMinor(baseMinor)}</strong></div>
                  <div className="reviewRow"><span>Comissão NGuvulo (10%)</span><strong>{formatKzMinor(commissionMinor)}</strong></div>
                  <div className="reviewRow"><span>Preço final para o cliente</span><strong>{formatKzMinor(previewPrice)}</strong></div>
                  <div className="reviewRow"><span>Entrega/acesso</span><strong>{delivery || "—"}</strong></div>
                  <div className="reviewRow"><span>Ficheiro</span><strong>{digitalFileName || (digitalFileUrl ? "Carregado" : "Nenhum")}</strong></div>
                  <div className="reviewRow"><span>Links YouTube</span><strong>{cleanYoutube.length ? `${cleanYoutube.length} link(s)` : "Nenhum"}</strong></div>
                  <div className="reviewRow"><span>Descrição curta</span><strong>{shortDescription || "—"}</strong></div>
                </div>
                <div className="reviewPreview">
                  <p className="affiliateLabel">Pré-visualização</p>
                  <div className="reviewCard">
                    <div className="reviewMedia">
                      {image ? <Image src={image} alt={title || "Produto"} fill sizes="320px" style={{objectFit:"cover"}} /> : <div className="reviewMediaEmpty">Sem imagem</div>}
                    </div>
                    <div className="reviewBody">
                      <span className="typeBadge">{cfg.label}</span>
                      <h3>{title || "Título do produto"}</h3>
                      <p>{shortDescription || "A descrição curta do produto vai aparecer aqui."}</p>
                      <strong className="reviewPrice">{formatKzMinor(previewPrice)}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {error ? <div className="authStatus isError" role="alert"><span className="authStatusIcon"><X /></span><p>{error}</p></div> : null}
          {ok ? <div className="authStatus isSuccess" role="status"><span className="authStatusIcon"><Check /></span><p>Produto criado. A redirecionar...</p></div> : null}

          <div className="dashFormActions wizardActions">
            {step > 0 ? <button type="button" className="btn btnOutline" onClick={goBack}>Voltar</button> : <span />}
            {step < 3 ? (
              <button type="button" className="btn btnAccent" onClick={goNext}>Continuar <ArrowRight /></button>
            ) : (
              <button type="submit" className="btn btnAccent" disabled={saving || !!uploading}>{saving ? "A guardar..." : "Criar produto"}</button>
            )}
          </div>
        </form>
      </div>
    </DashboardShell>
  );
}

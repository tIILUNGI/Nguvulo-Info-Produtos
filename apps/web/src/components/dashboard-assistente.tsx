"use client";

import { useMemo, useState } from "react";
import { DashboardShell } from "./dashboard-shell";
import { ArrowRight, Sparkles } from "./icons";

type Msg = { role: "user" | "assistant"; text: string };

function answer(input: string): string {
  const q = input.toLowerCase();
  if (q.includes("comiss")) return "A comissão da NGuvulo é de 10% sobre o preço base definido pelo vendedor. O preço final = preço base + 10%. Exemplo: base 10.000 Kz, comissão 1.000 Kz, total 11.000 Kz.";
  if (q.includes("produto") && (q.includes("criar") || q.includes("novo"))) return "Para criar um produto: vai a Meus produtos > Novo produto. Escolhe o tipo (curso, e-book, livro físico, evento, etc.), preenche título/descrição/preço base, carrega ficheiros ou links e publica. O produto aparece no catálogo após publicação.";
  if (q.includes("pagamento") || q.includes("multicaixa")) return "Neste momento os pagamentos estão em modo de demonstração (sem cobrança real). O checkout suporta Multicaixa Express e Transferência bancária como métodos, e a integração real pode ser ligada por provedor sem mudar o fluxo.";
  if (q.includes("afiliad")) return "O módulo de afiliados permite ativar o perfil de afiliado e gerar/rastrear referência. O rastreio de cliques já existe; comissões automáticas de afiliado são a próxima fase.";
  if (q.includes("venda") || q.includes("financeiro") || q.includes("saldo")) return "As vendas e o financeiro são calculados a partir das encomendas pagas. O valor líquido estimado = total bruto menos 10% de comissão NGuvulo. Saques automáticos ainda não estão ativos.";
  if (q.includes("ebook") || q.includes("e-book") || q.includes("download")) return "Para e-books/downloads, no produto escolhe o tipo E-book ou Download digital e carrega o ficheiro. Após compra paga, o cliente vê o botão de download na página da encomenda.";
  if (q.includes("bilhete") || q.includes("evento") || q.includes("ticket")) return "Para eventos, usa o tipo Evento/ingresso, define vagas e tipos de bilhete. Após compra paga, a encomenda mostra a confirmação com a referência do bilhete.";
  if (q.includes("livro")) return "Para livro físico, usa o tipo Livro físico, define stock e dados de entrega. O checkout pede morada quando há produto físico.";
  return "Posso ajudar com produtos, preços/comissão, pagamentos, afiliados, vendas, financeiro e acesso pós-compra. Diz-me o que queres fazer e eu indico o passo a passo no sistema.";
}

export function DashboardAssistente() {
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", text: "Olá. Sou o assistente da NGuvulo. Posso ajudar-te a criar produtos, perceber comissões, pagamentos, vendas e acessos pós-compra." },
  ]);
  const [input, setInput] = useState("");

  function send(text?: string) {
    const value = (text ?? input).trim();
    if (!value) return;
    const userMsg: Msg = { role: "user", text: value };
    const reply: Msg = { role: "assistant", text: answer(value) };
    setMessages((m) => [...m, userMsg, reply]);
    setInput("");
  }

  const suggestions = ["Como criar um produto?", "Como funciona a comissão?", "Pagamentos Multicaixa", "Como funciona afiliados?"];

  return (
    <DashboardShell title="Assistente IA" subtitle="Ajuda prática para gerir o teu negócio na NGuvulo.">
      <section className="dashCard">
        <div className="dashCardHead"><div><h2>Assistente NGuvulo</h2><p>Respostas rápidas baseadas nas regras do sistema.</p></div></div>
        <div className="aiSuggestions">
          {suggestions.map((s) => <button key={s} type="button" className="aiSuggestion" onClick={() => send(s)}>{s}</button>)}
        </div>
        <div className="aiChat">
          {messages.map((m, i) => (
            <div key={i} className={`aiMsg ${m.role === "user" ? "isUser" : "isAssistant"}`}>
              <span className="aiMsgRole">{m.role === "user" ? "Tu" : "Assistente"}</span>
              <p>{m.text}</p>
            </div>
          ))}
        </div>
        <div className="aiInputRow">
          <input className="aiInput" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Escreve uma pergunta..." onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); send(); } }} />
          <button type="button" className="btn btnAccent" onClick={() => send()}><Sparkles /> Enviar</button>
        </div>
      </section>
    </DashboardShell>
  );
}

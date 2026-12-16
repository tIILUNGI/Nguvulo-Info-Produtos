import type { Metadata } from "next";
import { LegalShell } from "@/components/legal-shell";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Política de Privacidade e Cookies",
  description:
    "Sabe como a NGuvulo recolhe, utiliza e protege os teus dados pessoais e como gerimos cookies e ferramentas de análise.",
  path: "/privacidade",
});

export default function PrivacyPage() {
  return (
    <LegalShell
      title="Política de Privacidade e Cookies"
      intro="Explicamos de forma clara que dados recolhemos, para que fins os usamos e como podes exercer os teus direitos."
    >
      <section>
        <h2>1. Responsável pelo tratamento</h2>
        <p>
          A NGuvulo é a entidade responsável pelo tratamento dos dados pessoais
          recolhidos neste marketplace digital. Atuamos em conformidade com a
          Lei n.º 22/11, de 17 de junho, sobre a Proteção de Dados Pessoais de
          Angola, e seguimos boas práticas alinhadas com o RGPD e a LGPD.
        </p>
      </section>

      <section>
        <h2>2. Dados que recolhemos</h2>
        <ul>
          <li>
            <strong>Dados de conta:</strong> nome, endereço de email e
            palavra-passe (armazenada apenas como hash irreversível).
          </li>
          <li>
            <strong>Dados de sessão:</strong> endereço IP, tipo de navegador e
            dispositivo, data de início e expiração da sessão.
          </li>
          <li>
            <strong>Dados de utilização:</strong> apenas quando autorizas, dados
            agregados de navegação recolhidos pelo Google Analytics 4.
          </li>
        </ul>
      </section>

      <section>
        <h2>3. Finalidades e fundamentos</h2>
        <ul>
          <li>Criar e gerir a tua conta e autenticar o teu acesso.</li>
          <li>Proteger a conta através de limites de tentativas e registo de sessões.</li>
          <li>Enviar comunicações essenciais sobre a conta e a segurança.</li>
          <li>
            Medir e melhorar a experiência do site, com base no teu
            consentimento para cookies de análise.
          </li>
        </ul>
      </section>

      <section id="cookies">
        <h2>4. Cookies e tecnologias semelhantes</h2>
        <p>
          Utilizamos cookies estritamente necessários para manter a sessão
          iniciada e proteger o formulário de autenticação. Estes cookies são
          httpOnly e não podem ser lidos por scripts da página.
        </p>
        <p>
          Os cookies de análise do Google Analytics 4 só são ativados depois de
          selecionares «Aceitar todos» no aviso de cookies. Podes alterar ou
          retirar a tua escolha a qualquer momento através da opção «Cookies»
          no rodapé do site ou nas definições do teu navegador.
        </p>
      </section>

      <section>
        <h2>5. Partilha com terceiros</h2>
        <p>
          Não vendemos dados pessoais. Recorremos a fornecedores de
          infraestrutura e, quando autorizado, ao Google Analytics, sempre com
          obrigações contratuais de confidencialidade e segurança.
        </p>
      </section>

      <section>
        <h2>6. Conservação</h2>
        <p>
          Os dados da conta são conservados enquanto esta se mantiver ativa. As
          sessões expiram automaticamente e os registos de segurança são
          eliminados quando deixam de ser necessários.
        </p>
      </section>

      <section>
        <h2>7. Os teus direitos</h2>
        <p>
          Podes pedir acesso, retificação, eliminação, limitação ou oposição ao
          tratamento dos teus dados, bem como retirar o consentimento dado.
          Para exercer estes direitos, escreve para
          privacidade@nguvulo.ao. Responderemos no prazo legal aplicável.
        </p>
      </section>

      <section>
        <h2>8. Segurança</h2>
        <p>
          As palavras-passe são protegidas com hash bcrypt, os tokens de sessão
          são guardados apenas em forma de hash e o acesso à API é limitado por
          taxa para travar tentativas abusivas.
        </p>
      </section>
    </LegalShell>
  );
}

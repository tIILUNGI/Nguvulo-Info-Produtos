import type { Metadata } from "next";
import { LegalShell } from "@/components/legal-shell";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Termos e Condições",
  description:
    "Consulta as condições de utilização da NGuvulo, o marketplace digital de Angola para cursos, e-books, eventos e serviços.",
  path: "/termos",
});

export default function TermsPage() {
  return (
    <LegalShell
      title="Termos e Condições"
      intro="Estas condições regem a utilização da NGuvulo por compradores, criadores e visitantes."
    >
      <section>
        <h2>1. A plataforma</h2>
        <p>
          A NGuvulo é um marketplace digital que liga criadores, formadores e
          empresas a compradores em Angola, reunindo cursos, e-books, livros,
          eventos, serviços e produtos digitais num único espaço.
        </p>
      </section>

      <section>
        <h2>2. Conta de utilizador</h2>
        <ul>
          <li>Deves fornecer informação verdadeira e mantê-la atualizada.</li>
          <li>
            A palavra-passe é pessoal e intransmissível. Deves comunicar-nos
            qualquer acesso não autorizado.
          </li>
          <li>
            Podemos suspender contas que violem estes termos ou a legislação
            aplicável.
          </li>
        </ul>
      </section>

      <section>
        <h2>3. Uso aceitável</h2>
        <p>
          Comprometes-te a não utilizar a plataforma para atividades ilícitas,
          fraudulentas ou que prejudiquem outros utilizadores, incluindo
          tentativas de acesso indevido a contas ou sistemas.
        </p>
      </section>

      <section>
        <h2>4. Compra e venda</h2>
        <p>
          Os preços são apresentados em kwanzas (AOA). O catálogo atual é
          demonstrativo e o checkout seguro será ativado numa fase seguinte. Os
          criadores são responsáveis pela legalidade, qualidade e entrega dos
          produtos que publicam.
        </p>
      </section>

      <section>
        <h2>5. Propriedade intelectual</h2>
        <p>
          A marca, o design e os conteúdos da NGuvulo pertencem aos respetivos
          titulares. Os produtos vendidos na plataforma mantêm-se propriedade
          dos criadores, que concedem ao comprador a licença de utilização
          indicada em cada oferta.
        </p>
      </section>

      <section>
        <h2>6. Responsabilidade</h2>
        <p>
          Fazemos os esforços razoáveis para manter a plataforma disponível e
          segura, mas não garantimos a ausência de interrupções técnicas nem
          somos responsáveis por conteúdos publicados por terceiros.
        </p>
      </section>

      <section>
        <h2>7. Alterações e contacto</h2>
        <p>
          Estes termos podem ser atualizados, sendo as alterações relevantes
          comunicadas na plataforma. Para questões sobre estas condições,
          contacta-nos através de apoio@nguvulo.ao.
        </p>
      </section>
    </LegalShell>
  );
}

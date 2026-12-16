import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "./brand";
import { CookiePreferencesButton } from "./cookie-consent";
import { ArrowRight } from "./icons";

type LegalShellProps = {
  title: string;
  intro: string;
  children: ReactNode;
};

export function LegalShell({ title, intro, children }: LegalShellProps) {
  return (
    <div className="legalPage">
      <header className="legalHeader">
        <div className="container legalHeaderInner">
          <Logo />
          <Link className="btn btnOutline btnSmall" href="/">
            <ArrowRight className="iconFlip" />
            Voltar ao site
          </Link>
        </div>
      </header>

      <main className="container legalMain">
        <div className="legalIntro">
          <h1>{title}</h1>
          <p>{intro}</p>
          <span>Última atualização: dezembro de 2026</span>
        </div>

        <article className="legalCard">{children}</article>

        <footer className="legalFooter">
          <span>© 2026 NGuvulo. Todos os direitos reservados.</span>
          <nav aria-label="Informação legal">
            <Link href="/privacidade">Privacidade</Link>
            <Link href="/termos">Termos</Link>
            <CookiePreferencesButton>Cookies</CookiePreferencesButton>
          </nav>
        </footer>
      </main>
    </div>
  );
}

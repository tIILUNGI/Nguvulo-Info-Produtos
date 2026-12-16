import Link from "next/link";
import { Logo } from "@/components/brand";
import { ArrowRight, Search } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="notFoundPage">
      <header className="legalHeader">
        <div className="container legalHeaderInner">
          <Logo />
          <Link className="btn btnOutline btnSmall" href="/login">
            Entrar
          </Link>
        </div>
      </header>

      <main className="container notFoundMain">
        <div className="notFoundCard">
          <span className="heroGlow heroGlowA" aria-hidden="true" />
          <span className="heroGlow heroGlowB" aria-hidden="true" />
          <span className="heroGrid" aria-hidden="true" />
          <span className="notFoundCode" aria-hidden="true">
            404
          </span>
          <span className="notFoundIcon" aria-hidden="true">
            <Search />
          </span>
          <h1>Página não encontrada.</h1>
          <p>
            O endereço que tentaste abrir não existe ou já foi movido. Podes
            voltar ao início ou explorar os destaques do marketplace.
          </p>
          <div className="notFoundActions">
            <Link className="btn btnAccent" href="/">
              Voltar ao início
              <ArrowRight />
            </Link>
            <Link className="btn btnGhostLight" href="/#catalogo">
              Ver destaques
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

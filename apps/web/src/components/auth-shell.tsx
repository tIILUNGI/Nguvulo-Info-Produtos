"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { LanguageSwitch } from "./language-switch";

const showcaseProducts = [
  { kind: "Curso", name: "Design Gráfico", price: "Kz 24.900", image: "/images/prod-design.jpg" },
  { kind: "Evento", name: "Luanda Creative Summit", price: "Kz 12.000", image: "/images/prod-summit.jpg" },
  { kind: "E-book", name: "Finanças Pessoais", price: "Kz 4.900", image: "/images/prod-financas.jpg" },
];

export function AuthShell({ children }: { children: ReactNode }) {
  const { locale } = useI18n();
  const isEn = locale === "en";
  return (
    <div className="authPage">
      <aside className="authShowcase" aria-label="NGuvulo">
        <span className="heroGlow heroGlowA" aria-hidden="true" />
        <span className="heroGlow heroGlowB" aria-hidden="true" />
        <span className="heroGrid" aria-hidden="true" />

        <Link className="authLogo" href="/" aria-label="NGuvulo" title={isEn ? "Back to site" : "Voltar ao site"}>
          <Image className="brandMark" src="/nguvulo-mark.png" alt="" width={52} height={40} loading="eager" />
          <span className="brandName">NGuvulo<span className="brandDot">.</span></span>
        </Link>

        <div className="authShowcaseCopy">
          <h1>
            {isEn ? "Buy, sell and learn" : "Compra, vende e aprende"}
            <br />
            <span className="heroAccent">{isEn ? "in one place." : "num só lugar."}</span>
          </h1>
          <p className="authLead">
            {isEn
              ? "Courses, e-books, events and services from Angolan creators, all in one account."
              : "Cursos, e-books, eventos e serviços de criadores angolanos, todos numa conta só."}
          </p>
        </div>

        <div className="authShowcaseCards" aria-hidden="true">
          {showcaseProducts.map((product, index) => (
            <div className={`authMiniCard authMini${index + 1}`} key={product.name}>
              <div className="authMiniMedia">
                <Image src={product.image} alt="" fill sizes="160px" className="authMiniImg" />
              </div>
              <div className="authMiniInfo">
                <span>{product.kind}</span>
                <strong>{product.name}</strong>
                <em>{product.price}</em>
              </div>
            </div>
          ))}
        </div>
      </aside>

      <main className="authPanel">
        <div className="authLangRow"><LanguageSwitch /></div>
        {children}
      </main>
    </div>
  );
}

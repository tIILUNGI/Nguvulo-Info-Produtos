"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Locale = "pt" | "en";

type Dict = Record<string, string>;

const pt: Dict = {
  "nav.home": "Início",
  "nav.categories": "Categorias",
  "nav.highlights": "Destaques",
  "nav.how": "Como funciona",
  "nav.search": "Pesquisar no marketplace...",
  "nav.favorites": "Favoritos",
  "nav.cart": "Carrinho",
  "nav.login": "Entrar",
  "nav.catalog": "Ver catálogo",
  "auth.loginTitle": "Entra na tua conta",
  "auth.registerTitle": "Cria a tua conta",
  "auth.forgotTitle": "Recupera o acesso",
  "auth.email": "Email",
  "auth.password": "Palavra-passe",
  "auth.enter": "Entrar",
  "auth.create": "Criar conta",
  "auth.forgot": "Esqueceste-te da palavra-passe?",
  "auth.remember": "Manter sessão iniciada",
  "auth.or": "ou",
  "auth.google": "Continuar com Google",
  "auth.noAccount": "Ainda não tens conta?",
  "auth.hasAccount": "Já tens conta?",
  "auth.secure": "Ligação segura e dados tratados com confidencialidade.",
  "auth.privacy": "Política de privacidade",
  "auth.terms": "Termos de uso",
  "dash.overview": "Visão geral",
  "dash.catalog": "Catálogo",
  "dash.cart": "Carrinho",
  "dash.purchases": "Minhas compras",
  "dash.products": "Meus produtos",
  "dash.newProduct": "Novo produto",
  "dash.discover": "Discover / Gestão",
  "dash.communities": "Comunidades",
  "dash.sales": "Vendas",
  "dash.finance": "Financeiro",
  "dash.affiliates": "Afiliados",
  "dash.referrals": "Indicações",
  "dash.integrations": "Integrações",
  "dash.team": "Equipa",
  "dash.roadmap": "Roadmap",
  "dash.assistant": "Assistente IA",
  "dash.settings": "Definições",
  "dash.logout": "Terminar sessão",
  "dash.loggingOut": "A terminar...",
  "dash.loadingAccount": "A carregar a tua conta...",
  "lang.pt": "Português",
  "lang.en": "English",
  "theme.light": "Claro",
  "theme.dark": "Escuro",
  "theme.system": "Sistema",
  "section.negócio": "Negócio",
  "section.produtos": "Produtos",
  "section.vendas": "Vendas",
  "section.crescimento": "Crescimento",
  "section.sistema": "Sistema",
};

const en: Dict = {
  "nav.home": "Home",
  "nav.categories": "Categories",
  "nav.highlights": "Highlights",
  "nav.how": "How it works",
  "nav.search": "Search the marketplace...",
  "nav.favorites": "Favorites",
  "nav.cart": "Cart",
  "nav.login": "Sign in",
  "nav.catalog": "View catalog",
  "auth.loginTitle": "Sign in to your account",
  "auth.registerTitle": "Create your account",
  "auth.forgotTitle": "Recover access",
  "auth.email": "Email",
  "auth.password": "Password",
  "auth.enter": "Sign in",
  "auth.create": "Create account",
  "auth.forgot": "Forgot your password?",
  "auth.remember": "Keep me signed in",
  "auth.or": "or",
  "auth.google": "Continue with Google",
  "auth.noAccount": "Don't have an account?",
  "auth.hasAccount": "Already have an account?",
  "auth.secure": "Secure connection and confidential data handling.",
  "auth.privacy": "Privacy policy",
  "auth.terms": "Terms of use",
  "dash.overview": "Overview",
  "dash.catalog": "Catalog",
  "dash.cart": "Cart",
  "dash.purchases": "My purchases",
  "dash.products": "My products",
  "dash.newProduct": "New product",
  "dash.discover": "Discover / Management",
  "dash.communities": "Communities",
  "dash.sales": "Sales",
  "dash.finance": "Finance",
  "dash.affiliates": "Affiliates",
  "dash.referrals": "Referrals",
  "dash.integrations": "Integrations",
  "dash.team": "Team",
  "dash.roadmap": "Roadmap",
  "dash.assistant": "AI Assistant",
  "dash.settings": "Settings",
  "dash.logout": "Log out",
  "dash.loggingOut": "Logging out...",
  "dash.loadingAccount": "Loading your account...",
  "lang.pt": "Portuguese",
  "lang.en": "English",
  "theme.light": "Light",
  "theme.dark": "Dark",
  "theme.system": "System",
  "section.negócio": "Business",
  "section.produtos": "Products",
  "section.vendas": "Sales",
  "section.crescimento": "Growth",
  "section.sistema": "System",
};

const dicts: Record<Locale, Dict> = { pt, en };

type I18nContextValue = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string) => string;
};

const I18nContext = createContext<I18nContextValue>({
  locale: "pt",
  setLocale: () => {},
  t: (k) => pt[k] || en[k] || k,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("pt");

  useEffect(() => {
    const saved = localStorage.getItem("nguvulo.lang");
    if (saved === "pt" || saved === "en") setLocaleState(saved);
  }, []);

  function setLocale(l: Locale) {
    setLocaleState(l);
    localStorage.setItem("nguvulo.lang", l);
    document.documentElement.lang = l === "pt" ? "pt" : "en";
  }

  const value = useMemo<I18nContextValue>(() => ({
    locale,
    setLocale,
    t: (key: string) => dicts[locale][key] || dicts.pt[key] || key,
  }), [locale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}

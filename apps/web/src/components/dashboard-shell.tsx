"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { getMe, logoutAccount, type AuthUser } from "@/lib/auth-api";
import { useI18n } from "@/lib/i18n";
import { Logo } from "./brand";
import {
  ArrowRight,
  BarChart,
  BookOpen,
  CreditCard,
  Globe,
  Grid,
  Layers,
  LogOut,
  Menu,
  Monitor,
  Moon,
  Package,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  Store,
  Sun,
  Ticket,
  User,
  Users,
  Wallet,
  X,
} from "./icons";

type NavItem = { href: string; label: string; icon: ReactNode; exact?: boolean; section?: string };

const navKeyByHref: Record<string, string> = {
  "/conta": "dash.overview",
  "/conta/catalogo": "dash.catalog",
  "/conta/carrinho": "dash.cart",
  "/conta/compras": "dash.purchases",
  "/conta/produtos": "dash.products",
  "/conta/produtos/novo": "dash.newProduct",
  "/conta/descobrir": "dash.discover",
  "/conta/comunidades": "dash.communities",
  "/conta/vendas": "dash.sales",
  "/conta/financeiro": "dash.finance",
  "/conta/afiliados": "dash.affiliates",
  "/conta/indicacoes": "dash.referrals",
  "/conta/integracoes": "dash.integrations",
  "/conta/equipa": "dash.team",
  "/conta/roadmap": "dash.roadmap",
  "/conta/assistente": "dash.assistant",
  "/conta/definicoes": "dash.settings",
};

const navItems: NavItem[] = [
  { href: "/conta", label: "Visão geral", icon: <Grid />, exact: true, section: "Negócio" },
  { href: "/conta/catalogo", label: "Catálogo", icon: <Store />, section: "Negócio" },
  { href: "/conta/carrinho", label: "Carrinho", icon: <ShoppingBag />, section: "Negócio" },
  { href: "/conta/compras", label: "Minhas compras", icon: <Package />, section: "Negócio" },
  { href: "/conta/produtos", label: "Meus produtos", icon: <Layers />, section: "Produtos" },
  { href: "/conta/produtos/novo", label: "Novo produto", icon: <Plus />, section: "Produtos" },
  { href: "/conta/descobrir", label: "Discover / Gestão", icon: <Globe />, section: "Produtos" },
  { href: "/conta/comunidades", label: "Comunidades", icon: <Users />, section: "Produtos" },
  { href: "/conta/vendas", label: "Vendas", icon: <BarChart />, section: "Vendas" },
  { href: "/conta/financeiro", label: "Financeiro", icon: <Wallet />, section: "Vendas" },
  { href: "/conta/afiliados", label: "Afiliados", icon: <Users />, section: "Crescimento" },
  { href: "/conta/indicacoes", label: "Indicações", icon: <Ticket />, section: "Crescimento" },
  { href: "/conta/integracoes", label: "Integrações", icon: <CreditCard />, section: "Sistema" },
  { href: "/conta/equipa", label: "Equipa", icon: <Users />, section: "Sistema" },
  { href: "/conta/roadmap", label: "Roadmap", icon: <BookOpen />, section: "Sistema" },
  { href: "/conta/assistente", label: "Assistente IA", icon: <Sparkles />, section: "Sistema" },
  { href: "/conta/definicoes", label: "Definições", icon: <Settings />, section: "Sistema" },
];

function isActive(pathname: string, item: NavItem): boolean {
  if (item.exact) return pathname === item.href;
  if (item.href === "/conta/produtos") {
    return pathname === "/conta/produtos" || (pathname.startsWith("/conta/produtos/") && !pathname.startsWith("/conta/produtos/novo"));
  }
  return pathname === item.href || pathname.startsWith(item.href + "/");
}

function AngolaFlag() {
  return (
    <svg viewBox="0 0 24 16" width="20" height="14" aria-hidden="true" style={{ borderRadius: 2, display: "block" }}>
      <rect width="24" height="8" fill="#ce1126" />
      <rect y="8" width="24" height="8" fill="#000" />
      <path d="M9 6.2l.7 1.4 1.6.2-1.2 1 .4 1.5L9 9.5 7.5 10.3l.4-1.5-1.2-1 1.6-.2z" fill="#f9d616" />
      <path d="M11.2 6.1a2.8 2.8 0 1 0 0 3.8" fill="none" stroke="#f9d616" strokeWidth=".9" />
    </svg>
  );
}
function UkFlag() {
  return (
    <svg viewBox="0 0 24 16" width="20" height="14" aria-hidden="true" style={{ borderRadius: 2, display: "block" }}>
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0l24 16M24 0L0 16" stroke="#fff" strokeWidth="3" />
      <path d="M0 0l24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.8" />
      <path d="M12 0v16M0 8h24" stroke="#fff" strokeWidth="5" />
      <path d="M12 0v16M0 8h24" stroke="#C8102E" strokeWidth="3" />
    </svg>
  );
}

export function DashboardShell({
  children,
  title,
  subtitle,
}: {
  children: ReactNode;
  title: string;
  subtitle?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { locale, setLocale, t } = useI18n();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(false);
  const [retryTick, setRetryTick] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [themePref, setThemePref] = useState<"light" | "dark" | "system">("system");
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");
  const [langOpen, setLangOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [topSearch, setTopSearch] = useState("");
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("nguvulo.theme");
    if (saved === "light" || saved === "dark" || saved === "system") setThemePref(saved);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const resolved = themePref === "system" ? (mq.matches ? "dark" : "light") : themePref;
      setResolvedTheme(resolved);
      document.documentElement.setAttribute("data-dash-theme", resolved);
    };
    apply();
    localStorage.setItem("nguvulo.theme", themePref);
    mq.addEventListener?.("change", apply);
    return () => mq.removeEventListener?.("change", apply);
  }, [themePref]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const saved = sessionStorage.getItem("nguvulo.dashNavScroll");
    if (saved) {
      const n = Number(saved);
      if (!Number.isNaN(n)) nav.scrollTop = n;
    }
    const active = nav.querySelector<HTMLElement>(".dashNavItem.isActive");
    if (active) {
      const navRect = nav.getBoundingClientRect();
      const itemRect = active.getBoundingClientRect();
      if (itemRect.top < navRect.top || itemRect.bottom > navRect.bottom) {
        active.scrollIntoView({ block: "nearest" });
      }
    }
  }, [pathname, loading]);

  useEffect(() => {
    let active = true;
    setAuthError(false);
    async function load() {
      const result = await getMe();
      if (!active) return;
      if (!result.ok) {
        if (result.status === 401 || result.status === 403) {
          router.replace("/login?redirect=" + encodeURIComponent(pathname || "/conta"));
          return;
        }
        setLoading(false);
        setAuthError(true);
        return;
      }
      setUser(result.data.user);
      setLoading(false);
    }
    void load();
    return () => { active = false; };
  }, [router, pathname, retryTick]);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    await logoutAccount();
    router.push("/login");
    router.refresh();
  }

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = topSearch.trim();
    router.push(q ? `/conta/catalogo?q=${encodeURIComponent(q)}` : "/conta/catalogo");
  }

  if (authError && !user) {
    return (
      <div className="dashLoading">
        <div className="dashLoadingCard dashLoadingCol">
          <p>{locale === "en" ? "Could not reach the server. Check your connection and try again." : "Não foi possível contactar o servidor. Verifica a ligação e tenta novamente."}</p>
          <button
            type="button"
            className="btn btnAccent btnSmall"
            onClick={() => { setLoading(true); setAuthError(false); setRetryTick((v) => v + 1); }}
          >
            {locale === "en" ? "Try again" : "Tentar novamente"}
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="dashLoading">
        <div className="dashLoadingCard">
          <span className="btnSpinner btnSpinnerDark" aria-hidden="true" />
          <p>{t("dash.loadingAccount")}</p>
        </div>
      </div>
    );
  }

  let lastSection = "";
  const ThemeIcon = themePref === "dark" ? Moon : themePref === "light" ? Sun : Monitor;
  return (
    <div className="dash" data-theme={resolvedTheme}>
      <aside className={`dashSidebar ${mobileOpen ? "isOpen" : ""}`}>
        <div className="dashSidebarTop">
          <Logo />
          <button type="button" className="dashCloseMobile" onClick={() => setMobileOpen(false)} aria-label="Fechar menu">
            <X />
          </button>
        </div>

        <div className="dashAccountBadge">
          <span className="dashAvatar" aria-hidden="true" style={user?.avatarUrl ? { overflow: "hidden", position: "relative" } : undefined}>
            {user?.avatarUrl ? <Image src={user.avatarUrl} alt="" fill sizes="40px" style={{ objectFit: "cover" }} /> : <User />}
          </span>
          <div className="dashAccountMeta">
            <strong>{user?.name || "Conta"}</strong>
            <span>{user?.email}</span>
          </div>
        </div>

        <nav className="dashNav" aria-label="Menu da conta" ref={navRef} onScroll={(e) => sessionStorage.setItem("nguvulo.dashNavScroll", String(e.currentTarget.scrollTop))}>
          {navItems.map((item) => {
            const showSection = item.section && item.section !== lastSection;
            if (item.section) lastSection = item.section;
            return (
              <div key={item.href}>
                {showSection ? <p className="dashNavSection">{t("section." + (item.section || "").toLowerCase()) || item.section}</p> : null}
                <Link
                  href={item.href}
                  className={`dashNavItem ${isActive(pathname, item) ? "isActive" : ""}`}
                  onClick={() => {
                    if (navRef.current) sessionStorage.setItem("nguvulo.dashNavScroll", String(navRef.current.scrollTop));
                    setMobileOpen(false);
                  }}
                >
                  <span className="dashNavIcon">{item.icon}</span>
                  <span>{t(navKeyByHref[item.href] || item.label)}</span>
                </Link>
              </div>
            );
          })}
        </nav>

        <div className="dashSidebarBottom">
          <button type="button" className="dashNavItem dashNavItemMuted dashLogout" onClick={handleLogout} disabled={loggingOut}>
            <span className="dashNavIcon"><LogOut /></span>
            <span>{loggingOut ? t("dash.loggingOut") : t("dash.logout")}</span>
          </button>
        </div>
      </aside>

      {mobileOpen ? <button className="dashOverlay" aria-label="Fechar menu" onClick={() => setMobileOpen(false)} /> : null}

      <div className="dashMain">
        <header className="dashTopbar">
          <button type="button" className="dashMobileMenu" onClick={() => setMobileOpen(true)} aria-label="Abrir menu">
            <Menu />
          </button>

          <form className="dashTopSearch" onSubmit={submitSearch} role="search">
            <Search />
            <input value={topSearch} onChange={(e) => setTopSearch(e.target.value)} placeholder={locale === "en" ? "Search in the system..." : "Pesquisar no sistema..."} />
          </form>

          <div className="dashTopActions">
            <div className="dashDropWrap">
              <button type="button" className="dashIconBtn" aria-label="Idioma" onClick={() => { setLangOpen((v) => !v); setThemeOpen(false); }}>
                <Globe />
              </button>
              {langOpen ? (
                <div className="dashDrop">
                  <button type="button" className={`dashDropItem ${locale === "pt" ? "isActive" : ""}`} onClick={() => { setLocale("pt"); setLangOpen(false); }}>
                    <AngolaFlag /> <span>Português (AO)</span>
                  </button>
                  <button type="button" className={`dashDropItem ${locale === "en" ? "isActive" : ""}`} onClick={() => { setLocale("en"); setLangOpen(false); }}>
                    <UkFlag /> <span>English (UK)</span>
                  </button>
                </div>
              ) : null}
            </div>

            <div className="dashDropWrap">
              <button type="button" className="dashIconBtn" aria-label="Tema" onClick={() => { setThemeOpen((v) => !v); setLangOpen(false); }}>
                <ThemeIcon />
              </button>
              {themeOpen ? (
                <div className="dashDrop">
                  <button type="button" className={`dashDropItem ${themePref === "light" ? "isActive" : ""}`} onClick={() => { setThemePref("light"); setThemeOpen(false); }}><Sun /> <span>{t("theme.light")}</span></button>
                  <button type="button" className={`dashDropItem ${themePref === "dark" ? "isActive" : ""}`} onClick={() => { setThemePref("dark"); setThemeOpen(false); }}><Moon /> <span>{t("theme.dark")}</span></button>
                  <button type="button" className={`dashDropItem ${themePref === "system" ? "isActive" : ""}`} onClick={() => { setThemePref("system"); setThemeOpen(false); }}><Monitor /> <span>{t("theme.system")}</span></button>
                </div>
              ) : null}
            </div>
          </div>
        </header>
        <div className="dashPageHead">
          <h1>{title}</h1>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
        <div className="dashContent">{children}</div>
      </div>
    </div>
  );
}

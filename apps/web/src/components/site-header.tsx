"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Logo } from "./brand";
import { LanguageSwitch } from "./language-switch";
import { useI18n } from "@/lib/i18n";
import {
  ArrowUpRight,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "./icons";

type SiteHeaderProps = {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  onSearchSubmit?: (value: string) => void;
  favoritesCount?: number;
  cartCount?: number;
  onFavoritesClick?: () => void;
  onCartClick?: () => void;
};

const navLinks = [
  { key: "nav.home", href: "#inicio" },
  { key: "nav.categories", href: "#categorias" },
  { key: "nav.highlights", href: "#catalogo" },
  { key: "nav.how", href: "#como-funciona" },
]

export function SiteHeader({
  searchValue,
  onSearchChange,
  onSearchSubmit,
  favoritesCount = 0,
  cartCount = 0,
  onFavoritesClick,
  onCartClick,
}: SiteHeaderProps) {
  const { t } = useI18n();
  const [internalSearch, setInternalSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const value = searchValue ?? internalSearch;

  function updateSearch(nextValue: string) {
    if (onSearchChange) {
      onSearchChange(nextValue);
    } else {
      setInternalSearch(nextValue);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = value.trim();
    if (onSearchSubmit) {
      onSearchSubmit(trimmed);
    } else {
      window.location.assign(
        trimmed ? `/?q=${encodeURIComponent(trimmed)}#catalogo` : "/#catalogo",
      );
    }
    setMobileOpen(false);
  }

  const searchForm = (
    <form className="headerSearch" role="search" onSubmit={handleSubmit}>
      <Search aria-hidden="true" />
      <input
        type="search"
        aria-label={t("nav.search")}
        placeholder={t("nav.search")}
        value={value}
        onChange={(event) => updateSearch(event.target.value)}
      />
      <button type="submit" aria-label={t("nav.search")}>
        <Search aria-hidden="true" />
      </button>
    </form>
  );

  const favoritesButton = onFavoritesClick ? (
    <button
      type="button"
      className="iconAction favoritesAction"
      aria-label={`${t("nav.favorites")} (${favoritesCount})`}
      onClick={onFavoritesClick}
    >
      <Heart />
      {favoritesCount > 0 ? <span className="countBadge">{favoritesCount}</span> : null}
    </button>
  ) : (
    <Link className="iconAction favoritesAction" href="/?favoritos=1#catalogo" aria-label={t("nav.favorites")}>
      <Heart />
    </Link>
  );

  const cartButton = onCartClick ? (
    <button
      type="button"
      className="iconAction cartAction"
      aria-label={`${t("nav.cart")} (${cartCount})`}
      onClick={onCartClick}
    >
      <ShoppingBag />
      {cartCount > 0 ? <span className="countBadge">{cartCount}</span> : null}
    </button>
  ) : (
    <Link className="iconAction cartAction" href="/#catalogo" aria-label={t("nav.cart")}>
      <ShoppingBag />
    </Link>
  );

  return (
    <header className="siteHeader">
      <div className="container headerInner">
        <Logo />

        <nav className="headerNav" aria-label="Navegação principal">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href}>
              {t(link.key)}
            </a>
          ))}
        </nav>

        <div className="headerSearchWrap">{searchForm}</div>

        <div className="headerActions">
          {favoritesButton}
          {cartButton}
          <LanguageSwitch />
          <Link className="headerLogin" href="/login">
            <User />
            <span>{t("nav.login")}</span>
          </Link>
          <button
            type="button"
            className="mobileMenuBtn"
            aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="mobilePanel" id="mobile-nav">
          <div className="container mobilePanelInner">
            <form className="headerSearch mobileSearch" role="search" onSubmit={handleSubmit}>
              <Search aria-hidden="true" />
              <input
                type="search"
                aria-label="Pesquisar no marketplace"
                placeholder="Pesquisar no marketplace..."
                value={value}
                onChange={(event) => updateSearch(event.target.value)}
              />
              <button type="submit" aria-label="Pesquisar">
                <Search aria-hidden="true" />
              </button>
            </form>
            <nav className="mobileNav" aria-label="Navegação móvel">
              {navLinks.map((link) => (
                <a key={link.href} href={link.href} onClick={() => setMobileOpen(false)}>
                  {t(link.key)}
                </a>
              ))}
            </nav>
            <div className="mobilePanelActions">
              <Link
                className="btn btnOutline"
                href="/login"
                onClick={() => setMobileOpen(false)}
              >
                <User />
                Entrar
              </Link>
              <Link
                className="btn btnAccent"
                href="/login?modo=registo"
                onClick={() => setMobileOpen(false)}
              >
                Criar conta
                <ArrowUpRight />
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}

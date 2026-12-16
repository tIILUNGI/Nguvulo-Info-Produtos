"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import {
  categories,
  formatKz,
  products,
  spotlightProduct,
  type Product,
} from "@/data/catalog";
import {
  addCartItem,
  changeCartItemQuantity,
  getCartServerSnapshot,
  getCartSnapshot,
  removeCartItem,
  subscribeCart,
} from "@/lib/cart";
import { Logo } from "./brand";
import { listCatalogProducts } from "@/lib/commerce-api";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  Eye,
  GraduationCap,
  Grid,
  Heart,
  HeartFilled,
  Home,
  Lock,
  Mail,
  MapPin,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Ticket,
  Trash,
  User,
  Wallet,
  X,
} from "./icons";
import { CookiePreferencesButton } from "./cookie-consent";
import { SiteHeader } from "./site-header";

const trustItems = [
  {
    icon: <ShieldCheck />,
    title: "Compra protegida",
    text: "Pagamento seguro do início ao fim.",
  },
  {
    icon: <Download />,
    title: "Entrega digital imediata",
    text: "Acede ao conteúdo logo após a compra.",
  },
  {
    icon: <Wallet />,
    title: "Preços em kwanzas",
    text: "Valores claros, sem surpresas.",
  },
  {
    icon: <MapPin />,
    title: "Feito para Angola",
    text: "Criadores, profissionais e empresas locais.",
  },
];

const howSteps = [
  {
    icon: <Search />,
    title: "Descobre o que precisas",
    text: "Explora 10 categorias e encontra produtos digitais, eventos, livros e serviços num só lugar.",
  },
  {
    icon: <ShoppingBag />,
    title: "Compra em segurança",
    text: "Paga em kwanzas e recebe a confirmação da tua encomenda de forma simples e transparente.",
  },
  {
    icon: <GraduationCap />,
    title: "Acede ou recebe",
    text: "Os conteúdos digitais ficam disponíveis na hora. Livros e experiências seguem o combinado.",
  },
];

const countdownLabels: Array<{ key: "days" | "hours" | "mins" | "secs"; label: string }> = [
  { key: "days", label: "dias" },
  { key: "hours", label: "horas" },
  { key: "mins", label: "min" },
  { key: "secs", label: "seg" },
];

function isEmailValid(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function Storefront() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("todas");
  const [favorites, setFavorites] = useState<string[]>([]);
  const cart = useSyncExternalStore(
    subscribeCart,
    getCartSnapshot,
    getCartServerSnapshot,
  );
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [apiProducts, setApiProducts] = useState<Product[]>([]);
  useEffect(() => {
    let active = true;
    listCatalogProducts().then((res) => {
      if (!active || !res.ok) return;
      const mapped: Product[] = res.data.products.map((p) => ({
        id: p.slug,
        title: p.title,
        categoryId: p.category.slug,
        categoryLabel: p.category.name,
        type: p.typeLabel || p.type,
        price: Math.round(p.priceMinor / 100),
        rating: 5,
        reviews: 0,
        image: p.image || '/images/prod-design.jpg',
        seller: p.seller || 'NGuvulo',
        delivery: p.delivery || 'Entrega digital',
        description: (p as any).description || (p as any).shortDescription || '',
        includes: p.includes || [],
      }));
      setApiProducts(mapped);
    });
    return () => { active = false; };
  }, []);
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState<"idle" | "error" | "success">(
    "idle",
  );
  const [countdown, setCountdown] = useState({
    days: 2,
    hours: 14,
    mins: 42,
    secs: 18,
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialQuery = params.get("q");
    const initialCategory = params.get("categoria");
    const favoritesOnly = params.get("favoritos") === "1";
    const openCartOnLoad = params.get("carrinho") === "1";
    const ref = params.get("ref");
    if (ref) {
      void fetch(`/api/v1/affiliate/track/${encodeURIComponent(ref)}`, { method: "POST" }).catch(() => {});
    }

    if (!initialQuery && !initialCategory && !favoritesOnly && !openCartOnLoad) {
      return;
    }

    // Applied after hydration so the static shell stays identical on server and client.
    const timer = window.setTimeout(() => {
      if (openCartOnLoad) {
        setCartOpen(true);
      }
      if (initialQuery) {
        setQuery(initialQuery);
      }
      if (
        initialCategory &&
        categories.some((category) => category.id === initialCategory)
      ) {
        setActiveCategory(initialCategory);
      }
      if (favoritesOnly) {
        setActiveCategory("favoritos");
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown((previous) => {
        let total =
          previous.days * 86400 +
          previous.hours * 3600 +
          previous.mins * 60 +
          previous.secs -
          1;
        if (total < 0) {
          total = 2 * 86400 + 14 * 3600 + 42 * 60 + 18 - 1;
        }
        return {
          days: Math.floor(total / 86400),
          hours: Math.floor((total % 86400) / 3600),
          mins: Math.floor((total % 3600) / 60),
          secs: total % 60,
        };
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!toast) {
      return;
    }
    const timer = window.setTimeout(() => setToast(null), 3800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!cartOpen && !selectedProduct) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [cartOpen, selectedProduct]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setCartOpen(false);
        setSelectedProduct(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const normalizedQuery = query.trim().toLocaleLowerCase("pt");

  const allProducts = useMemo(() => {
    if (apiProducts.length === 0) return products;
    const byId = new Set(apiProducts.map((p) => p.id));
    return [...apiProducts, ...products.filter((p) => !byId.has(p.id))];
  }, [apiProducts]);
  const filteredProducts = useMemo(() => {
    return allProducts.filter((product) => {
      const matchesCategory =
        activeCategory === "todas" ||
        (activeCategory === "favoritos"
          ? favorites.includes(product.id)
          : product.categoryId === activeCategory);

      if (!matchesCategory) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const haystack =
        `${product.title} ${product.categoryLabel} ${product.type} ${product.description} ${product.seller}`.toLocaleLowerCase(
          "pt",
        );

      return haystack.includes(normalizedQuery);
    });
  }, [activeCategory, favorites, normalizedQuery, allProducts]);

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .map(([id, quantity]) => {
        const product = allProducts.find((item) => item.id === id);
        return product ? { product, quantity } : null;
      })
      .filter((item): item is { product: Product; quantity: number } => item !== null);
  }, [cart, allProducts]);

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cartItems.reduce(
    (total, item) => total + item.quantity * item.product.price,
    0,
  );
  const activeCategoryName =
    categories.find((category) => category.id === activeCategory)?.name ?? "";

  function scrollToId(id: string) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    });
  }

  function selectCategory(categoryId: string) {
    setActiveCategory(categoryId);
    setQuery("");
    scrollToId("catalogo");
  }

  function showFavorites() {
    setActiveCategory("favoritos");
    setQuery("");
    scrollToId("catalogo");
  }

  function resetFilters() {
    setActiveCategory("todas");
    setQuery("");
  }

  function handleSearchSubmit(value: string) {
    setQuery(value);
    scrollToId("catalogo");
  }

  function toggleFavorite(productId: string) {
    setFavorites((previous) =>
      previous.includes(productId)
        ? previous.filter((id) => id !== productId)
        : [...previous, productId],
    );
  }

  function addToCart(product: Product, openDrawer = false) {
    addCartItem(product.id);

    if (openDrawer) {
      setSelectedProduct(null);
      setCartOpen(true);
      setToast(null);
    } else {
      setToast({
        id: Date.now(),
        message: `${product.title} adicionado ao carrinho.`,
      });
    }
  }

  function openCart() {
    setSelectedProduct(null);
    setToast(null);
    setCartOpen(true);
  }

  function updateQuantity(productId: string, delta: number) {
    changeCartItemQuantity(productId, delta);
  }

  function removeFromCart(productId: string) {
    const product = allProducts.find((item) => item.id === productId) ?? products.find((item) => item.id === productId);
    const label = product?.title ?? "este produto";
    if (!window.confirm(`Tens a certeza que pretendes remover "${label}" do carrinho?`)) {
      return;
    }
    removeCartItem(productId);
  }

  function goToCheckout() {
    setCartOpen(false);
    router.push("/checkout");
  }

  function handleNewsletter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isEmailValid(newsletterEmail.trim())) {
      setNewsletterStatus("error");
      return;
    }
    setNewsletterStatus("success");
    setNewsletterEmail("");
  }

  return (
    <>
      <SiteHeader
        searchValue={query}
        onSearchChange={setQuery}
        onSearchSubmit={handleSearchSubmit}
        favoritesCount={favorites.length}
        cartCount={cartCount}
        onFavoritesClick={showFavorites}
        onCartClick={openCart}
      />

      <main>
        <section className="heroSection" id="inicio">
          <div className="hero">
            <span className="heroGlow heroGlowA" aria-hidden="true" />
            <span className="heroGlow heroGlowB" aria-hidden="true" />
            <span className="heroGrid" aria-hidden="true" />

            <div className="container heroInner">
              <div className="heroCopy">
                <h1>
                  Compre e venda
                  <br />
                  <span className="heroAccent">num só lugar.</span>
                </h1>
                <p className="heroLead">
                  Cursos, e-books, eventos, ferramentas digitais e serviços.
                  Descobre novas oportunidades e apresenta também as tuas ofertas
                  a novos clientes.
                </p>
                <div className="heroActions">
                  <a className="btn btnAccent btnLarge" href="#categorias">
                    Explorar categorias
                    <ArrowRight />
                  </a>
                  <Link className="btn btnGhost btnLarge" href="/login?modo=registo">
                    Começar a vender
                    <ArrowUpRight />
                  </Link>
                </div>
              </div>

              <div className="heroStage" aria-hidden="true">
                <div className="stageCard stageCardMain">
                  <div className="stageMedia">
                    <Image
                      src="/images/prod-design.jpg"
                      alt=""
                      fill
                      sizes="(max-width: 900px) 60vw, 340px"
                      className="stageImg"
                      loading="eager"
                      fetchPriority="high"
                    />
                  </div>
                  <div className="stageInfo">
                    <span className="stageTag">Curso em destaque</span>
                    <strong>Design Gráfico</strong>
                    <div className="stagePrice">
                      <span>Kz 24.900</span>
                      <em>-40%</em>
                    </div>
                  </div>
                </div>

                <div className="stageCard stageCardTop">
                  <div className="stageMedia">
                    <Image
                      src="/images/prod-summit.jpg"
                      alt=""
                      fill
                      sizes="200px"
                      className="stageImg"
                    />
                  </div>
                  <div className="stageInfo">
                    <span className="stageTag">Evento</span>
                    <strong>Luanda Creative Summit</strong>
                    <span className="stageSmallPrice">Kz 12.000</span>
                  </div>
                </div>

                <div className="stageCard stageCardBottom">
                  <div className="stageMedia">
                    <Image
                      src="/images/prod-templates.jpg"
                      alt=""
                      fill
                      sizes="200px"
                      className="stageImg"
                    />
                  </div>
                  <div className="stageInfo">
                    <span className="stageTag">Download</span>
                    <strong>50 Templates de Gestão</strong>
                    <span className="stageSmallPrice">Kz 7.500</span>
                  </div>
                </div>

                <div className="stageChip chipTop">
                  <Download />
                  Entrega imediata
                </div>
                <div className="stageChip chipBottom">
                  <Wallet />
                  Pagamento em Kz
                </div>
              </div>
            </div>
          </div>

          <div className="container">
            <div className="trustBar" aria-label="Vantagens da NGuvulo">
              {trustItems.map((item) => (
                <div className="trustItem" key={item.title}>
                  <span className="trustIcon">{item.icon}</span>
                  <div>
                    <strong>{item.title}</strong>
                    <span>{item.text}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section categoriesSection" id="categorias">
          <div className="container">
            <div className="sectionHead">
              <div>
                <span className="eyebrow">Explorar o marketplace</span>
                <h2>Encontra a categoria certa.</h2>
              </div>
              <p className="sectionAside">
                Tudo o que precisas para aprender, criar, participar ou oferecer,
                organizado num só lugar.
              </p>
            </div>

            <div className="categoryGrid">
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  className="categoryCard"
                  onClick={() => selectCategory(category.id)}
                  aria-label={`Ver ofertas de ${category.name}`}
                >
                  <Image
                    src={category.image}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1000px) 33vw, 240px"
                    className="categoryImg"
                  />
                  <span className="categoryShade" aria-hidden="true" />
                  <span className="categoryTop">
                    <span className="categoryKind">{category.kind}</span>
                    <span className="categoryArrow">
                      <ArrowUpRight />
                    </span>
                  </span>
                  <span className="categoryBottom">
                    <span className="categoryTitle">{category.name}</span>
                    <span className="categoryDesc">{category.description}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="section dealSection" aria-label="Oferta em destaque">
          <div className="container">
            <div className="dealCard">
              <span className="dealGlow" aria-hidden="true" />
              <div className="dealMedia">
                <Image
                  src={spotlightProduct.image}
                  alt=""
                  fill
                  sizes="(max-width: 760px) 90vw, 260px"
                  className="dealImg"
                />
                <span className="dealBadge">-40%</span>
              </div>
              <div className="dealCopy">
                <span className="dealEyebrow">Oferta em destaque</span>
                <h2>{spotlightProduct.title}</h2>
                <p>{spotlightProduct.description}</p>
                <div className="dealPriceRow">
                  <strong>{formatKz(spotlightProduct.price)}</strong>
                  {spotlightProduct.oldPrice ? (
                    <span>{formatKz(spotlightProduct.oldPrice)}</span>
                  ) : null}
                </div>
              </div>
              <div className="dealTimer" aria-label="Tempo restante da oferta">
                {countdownLabels.map((item) => (
                  <div className="timerCell" key={item.key}>
                    <strong>{String(countdown[item.key]).padStart(2, "0")}</strong>
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="btn btnAccent dealBtn"
                onClick={() => setSelectedProduct(spotlightProduct)}
              >
                Ver oferta
                <ArrowRight />
              </button>
            </div>
          </div>
        </section>

        <section className="section catalogSection" id="catalogo">
          <div className="container">
            <div className="sectionHead">
              <div>
                <span className="eyebrow">Selecionados para ti</span>
                <h2>Destaques do marketplace.</h2>
              </div>
              <div className="catalogSummary" aria-live="polite">
                <span className="resultCount">
                  {filteredProducts.length}{" "}
                  {filteredProducts.length === 1 ? "oferta" : "ofertas"}
                </span>
                {activeCategoryName ? (
                  <span className="activeFilter">{activeCategoryName}</span>
                ) : null}
              </div>
            </div>

            <div className="filterRow" role="group" aria-label="Filtrar ofertas por categoria">
              <button
                type="button"
                className={`filterChip${activeCategory === "todas" ? " isActive" : ""}`}
                aria-pressed={activeCategory === "todas"}
                onClick={() => {
                  setActiveCategory("todas");
                }}
              >
                Todas
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  className={`filterChip${
                    activeCategory === category.id ? " isActive" : ""
                  }`}
                  aria-pressed={activeCategory === category.id}
                  onClick={() => {
                    setActiveCategory(category.id);
                    setQuery("");
                  }}
                >
                  {category.shortName}
                </button>
              ))}
              {favorites.length > 0 || activeCategory === "favoritos" ? (
                <button
                  type="button"
                  className={`filterChip filterChipHeart${
                    activeCategory === "favoritos" ? " isActive" : ""
                  }`}
                  aria-pressed={activeCategory === "favoritos"}
                  onClick={() => {
                    setActiveCategory("favoritos");
                    setQuery("");
                  }}
                >
                  <HeartFilled />
                  Favoritos ({favorites.length})
                </button>
              ) : null}
            </div>

            {normalizedQuery || activeCategory !== "todas" ? (
              <div className="activeFilters">
                {normalizedQuery ? (
                  <span>
                    Pesquisa: <strong>“{query.trim()}”</strong>
                  </span>
                ) : null}
                {activeCategory !== "todas" ? (
                  <span>
                    Filtro:{" "}
                    <strong>
                      {activeCategory === "favoritos"
                        ? "Favoritos"
                        : activeCategoryName}
                    </strong>
                  </span>
                ) : null}
                <button type="button" onClick={resetFilters}>
                  Limpar filtros
                  <X />
                </button>
              </div>
            ) : null}

            {filteredProducts.length > 0 ? (
              <div className="productGrid">
                {filteredProducts.map((product) => {
                  const isFavorite = favorites.includes(product.id);
                  const inCart = cart[product.id] ?? 0;

                  return (
                    <article className="productCard" key={product.id}>
                      <div className="productMedia">
                        <Image
                          src={product.image}
                          alt=""
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 300px"
                          className="productImg"
                        />
                        <button
                          type="button"
                          className="productImageBtn"
                          onClick={() => setSelectedProduct(product)}
                          aria-label={`Ver detalhes de ${product.title}`}
                        />
                        {product.badge ? (
                          <span
                            className={`productBadge badge${
                              product.badgeTone
                                ? product.badgeTone.charAt(0).toUpperCase() +
                                  product.badgeTone.slice(1)
                                : "Orange"
                            }`}
                          >
                            {product.badge}
                          </span>
                        ) : null}
                        <button
                          type="button"
                          className={`heartBtn${isFavorite ? " isActive" : ""}`}
                          aria-label={
                            isFavorite
                              ? `Remover ${product.title} dos favoritos`
                              : `Guardar ${product.title} nos favoritos`
                          }
                          aria-pressed={isFavorite}
                          onClick={() => toggleFavorite(product.id)}
                        >
                          {isFavorite ? <HeartFilled /> : <Heart />}
                        </button>
                        <button
                          type="button"
                          className="quickViewBtn"
                          onClick={() => setSelectedProduct(product)}
                        >
                          <Eye />
                          Vista rápida
                        </button>
                      </div>

                      <div className="productBody">
                        <div className="productMeta">
                          <span className="productType">{product.type}</span>
                        </div>
                        <h3 className="productTitle">
                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                          >
                            {product.title}
                          </button>
                        </h3>
                        <p className="productSeller">por {product.seller}</p>
                        <div className="productFoot">
                          <div className="priceWrap">
                            <span className="price">{formatKz(product.price)}</span>
                            {product.oldPrice ? (
                              <span className="oldPrice">
                                {formatKz(product.oldPrice)}
                              </span>
                            ) : null}
                          </div>
                          <button
                            type="button"
                            className={`addBtn${inCart > 0 ? " inCart" : ""}`}
                            onClick={() => addToCart(product)}
                            aria-label={`Adicionar ${product.title} ao carrinho`}
                          >
                            {inCart > 0 ? <Check /> : <Plus />}
                            <span>{inCart > 0 ? `Adicionar (${inCart})` : "Adicionar"}</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="emptyState">
                <span className="emptyIcon">
                  {activeCategory === "favoritos" ? <Heart /> : <Search />}
                </span>
                <h3>
                  {activeCategory === "favoritos"
                    ? "Ainda não tens favoritos."
                    : "Não encontrámos ofertas para essa pesquisa."}
                </h3>
                <p>
                  {activeCategory === "favoritos"
                    ? "Toca no coração de um produto para o guardares aqui."
                    : "Tenta outra palavra-chave ou explora todas as categorias do marketplace."}
                </p>
                <button type="button" className="btn btnAccent" onClick={resetFilters}>
                  Ver todos os produtos
                  <ArrowRight />
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="section promoSection" id="vender">
          <div className="container promoGrid">
            <article className="promoCard promoCreator">
              <div className="promoCopy">
                <span className="promoEyebrow">Para criadores e empresas</span>
                <h2>Vende o teu talento. Recebe em kwanzas.</h2>
                <p>
                  Abre a tua loja, apresenta os teus produtos e chega a novos
                  clientes em toda Angola.
                </p>
                <Link className="btn btnDark" href="/login?modo=registo">
                  Abrir a minha loja
                  <ArrowRight />
                </Link>
              </div>
              <div className="promoImage">
                <Image
                  src="/images/banner-vender.jpg"
                  alt="Equipa a planear um novo projecto"
                  fill
                  sizes="(max-width: 860px) 100vw, 44vw"
                  className="promoImg"
                />
              </div>
            </article>

            <article className="promoCard promoLearn">
              <span className="promoGlow" aria-hidden="true" />
              <div className="promoCopy">
                <span className="promoEyebrow">Aprender & evoluir</span>
                <h2>Conhecimento que abre portas.</h2>
                <p>
                  Cursos, e-books e formações para o teu próximo passo
                  profissional.
                </p>
                <button
                  type="button"
                  className="btn btnLight"
                  onClick={() => selectCategory("cursos")}
                >
                  Explorar formação
                  <ArrowRight />
                </button>
              </div>
              <div className="promoImage">
                <Image
                  src="/images/cat-cursos.jpg"
                  alt="Grupo de pessoas a aprender em conjunto"
                  fill
                  sizes="(max-width: 860px) 100vw, 44vw"
                  className="promoImg"
                />
              </div>
            </article>
          </div>
        </section>

        <section className="section howSection" id="como-funciona">
          <div className="container">
            <div className="sectionHead sectionHeadCenter">
              <div>
                <span className="eyebrow">Como funciona</span>
                <h2>Simples do início ao fim.</h2>
                <p className="sectionLead">
                  Compra ou vende em poucos passos, com tudo num só lugar.
                </p>
              </div>
            </div>

            <div className="stepsGrid">
              {howSteps.map((step, index) => (
                <article className="stepCard" key={step.title}>
                  <div className="stepTop">
                    <span className="stepNo">0{index + 1}</span>
                    <span className="stepIcon">{step.icon}</span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </article>
              ))}
            </div>

          </div>
        </section>

        <section className="newsletterSection" id="newsletter">
          <div className="container">
            <div className="newsletterCard">
              <span className="newsletterGlow" aria-hidden="true" />
              <div className="newsletterCopy">
                <span className="eyebrow eyebrowLight">Newsletter NGuvulo</span>
                <h2>As melhores oportunidades, na tua caixa de entrada.</h2>
                <p>
                  Novidades, ofertas e conteúdos para quem compra e vende em
                  Angola.
                </p>
              </div>
              <form className="newsletterForm" onSubmit={handleNewsletter} noValidate>
                <label className="srOnly" htmlFor="newsletter-email">
                  O teu email
                </label>
                <div className="newsletterField">
                  <Mail />
                  <input
                    id="newsletter-email"
                    type="email"
                    autoComplete="email"
                    placeholder="O teu melhor email"
                    value={newsletterEmail}
                    onChange={(event) => {
                      setNewsletterEmail(event.target.value);
                      if (newsletterStatus !== "idle") {
                        setNewsletterStatus("idle");
                      }
                    }}
                    aria-invalid={newsletterStatus === "error"}
                  />
                  <button type="submit" className="btn btnAccent">
                    Subscrever
                    <ArrowRight />
                  </button>
                </div>
                {newsletterStatus === "error" ? (
                  <p className="formMessage isError" role="alert">
                    Introduz um email válido para continuares.
                  </p>
                ) : null}
                {newsletterStatus === "success" ? (
                  <p className="formMessage isSuccess" role="status">
                    Subscrição confirmada. Obrigado por fazeres parte da NGuvulo.
                  </p>
                ) : null}
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="siteFooter" id="rodape">
        <div className="container">
          <div className="footerGrid">
            <div className="footerBrandCol">
              <Logo light />
              <p>
                O marketplace digital de Angola. Compra, vende e aprende num só
                lugar.
              </p>
              <span className="footerTag">
                <MapPin />
                Feito em Angola
              </span>
            </div>

            <div className="footerCol">
              <h3>Marketplace</h3>
              <a href="#categorias">Categorias</a>
              <a href="#catalogo">Destaques</a>
              <a href="#como-funciona">Como funciona</a>
              <a href="#newsletter">Newsletter</a>
            </div>

            <div className="footerCol">
              <h3>Para criadores</h3>
              <Link href="/login?modo=registo">Vender na NGuvulo</Link>
              <Link href="/login?modo=registo">Criar conta gratuita</Link>
              <Link href="/login">Entrar na minha conta</Link>
            </div>

            <div className="footerCol">
              <h3>Legal</h3>
              <Link href="/privacidade">Privacidade</Link>
              <Link href="/termos">Termos e condições</Link>
              <CookiePreferencesButton className="footerLinkBtn">
                Preferências de cookies
              </CookiePreferencesButton>
            </div>
          </div>

          <div className="footerBottom">
            <span>© 2026 NGuvulo. Todos os direitos reservados.</span>
            <span>Feito em Angola</span>
          </div>
        </div>
      </footer>

      <nav className="mobileDock" aria-label="Navegação rápida">
        <a href="#inicio" className="dockItem">
          <Home />
          <span>Início</span>
        </a>
        <a href="#categorias" className="dockItem">
          <Grid />
          <span>Categorias</span>
        </a>
        <button
          type="button"
          className="dockItem"
          onClick={() => {
            setActiveCategory("todas");
            setQuery("");
            scrollToId("catalogo");
          }}
        >
          <Ticket />
          <span>Destaques</span>
        </button>
        <button type="button" className="dockItem" onClick={showFavorites}>
          <span className="dockIconWrap">
            <Heart />
            {favorites.length > 0 ? (
              <span className="dockBadge">{favorites.length}</span>
            ) : null}
          </span>
          <span>Favoritos</span>
        </button>
        <Link href="/conta" className="dockItem">
          <User />
          <span>Conta</span>
        </Link>
      </nav>

      {selectedProduct ? (
        <div
          className="modalBackdrop"
          role="presentation"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="quickModal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-view-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="iconBtn modalClose"
              aria-label="Fechar detalhes"
              onClick={() => setSelectedProduct(null)}
              autoFocus
            >
              <X />
            </button>

            <div className="quickMedia">
              <Image
                src={selectedProduct.image}
                alt=""
                fill
                sizes="(max-width: 760px) 100vw, 420px"
                className="quickImg"
              />
              {selectedProduct.badge ? (
                <span
                  className={`productBadge badge${
                    selectedProduct.badgeTone
                      ? selectedProduct.badgeTone.charAt(0).toUpperCase() +
                        selectedProduct.badgeTone.slice(1)
                      : "Orange"
                  }`}
                >
                  {selectedProduct.badge}
                </span>
              ) : null}
            </div>

            <div className="quickBody">
              <span className="productType">
                {selectedProduct.type} · {selectedProduct.categoryLabel}
              </span>
              <h2 id="quick-view-title">{selectedProduct.title}</h2>
              <p className="quickDesc">{selectedProduct.description}</p>

              <div className="quickMeta">
                <span>
                  <Star />
                  {selectedProduct.rating.toFixed(1)} ({selectedProduct.reviews}{" "}
                  avaliações)
                </span>
                <span>
                  <Store />
                  {selectedProduct.seller}
                </span>
                <span>
                  <Download />
                  {selectedProduct.delivery}
                </span>
              </div>

              <ul className="includes">
                {selectedProduct.includes.map((item) => (
                  <li key={item}>
                    <span>
                      <Check />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>

              <div className="quickBuy">
                <div className="priceWrap priceWrapLarge">
                  <span className="price">{formatKz(selectedProduct.price)}</span>
                  {selectedProduct.oldPrice ? (
                    <span className="oldPrice">
                      {formatKz(selectedProduct.oldPrice)}
                    </span>
                  ) : null}
                </div>
                <button
                  type="button"
                  className="btn btnAccent"
                  onClick={() => addToCart(selectedProduct, true)}
                >
                  <ShoppingBag />
                  Adicionar ao carrinho
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {cartOpen ? (
        <>
          <div
            className="drawerBackdrop"
            role="presentation"
            onClick={() => setCartOpen(false)}
          />
          <aside
            className="cartDrawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
          >
            <div className="cartHead">
              <div>
                <span className="eyebrow">O teu carrinho</span>
                <h2 id="cart-title">
                  {cartCount === 0
                    ? "Ainda está vazio"
                    : `${cartCount} ${cartCount === 1 ? "artigo" : "artigos"}`}
                </h2>
              </div>
              <button
                type="button"
                className="iconBtn"
                aria-label="Fechar carrinho"
                onClick={() => setCartOpen(false)}
                autoFocus
              >
                <X />
              </button>
            </div>

            {cartItems.length === 0 ? (
              <div className="cartEmpty">
                <span className="emptyIcon">
                  <ShoppingBag />
                </span>
                <h3>A tua próxima descoberta começa aqui.</h3>
                <p>
                  Explora os destaques do marketplace e adiciona os teus produtos
                  preferidos ao carrinho.
                </p>
                <button
                  type="button"
                  className="btn btnAccent"
                  onClick={() => {
                    setCartOpen(false);
                    setActiveCategory("todas");
                    setQuery("");
                    scrollToId("catalogo");
                  }}
                >
                  Explorar produtos
                  <ArrowRight />
                </button>
              </div>
            ) : (
              <>
                <ul className="cartList">
                  {cartItems.map(({ product, quantity }) => (
                    <li className="cartItem" key={product.id}>
                      <div className="cartThumb">
                        <Image
                          src={product.image}
                          alt=""
                          fill
                          sizes="80px"
                          className="cartThumbImg"
                        />
                      </div>
                      <div className="cartItemBody">
                        <span className="productType">{product.type}</span>
                        <strong>{product.title}</strong>
                        <span className="cartItemPrice">
                          {formatKz(product.price * quantity)}
                        </span>
                        <div className="cartItemControls">
                          <div className="qtyStepper" aria-label={`Quantidade de ${product.title}`}>
                            <button
                              type="button"
                              aria-label="Diminuir quantidade"
                              onClick={() => updateQuantity(product.id, -1)}
                            >
                              <Minus />
                            </button>
                            <span>{quantity}</span>
                            <button
                              type="button"
                              aria-label="Aumentar quantidade"
                              onClick={() => updateQuantity(product.id, 1)}
                            >
                              <Plus />
                            </button>
                          </div>
                          <button
                            type="button"
                            className="removeBtn"
                            aria-label={`Remover ${product.title} do carrinho`}
                            onClick={() => removeFromCart(product.id)}
                          >
                            <Trash />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="cartFoot">
                  <div className="cartTotal">
                    <span>Subtotal</span>
                    <strong>{formatKz(subtotal)}</strong>
                  </div>
                  <p className="cartHint">
                    Entrega digital imediata após a confirmação do pagamento.
                  </p>
                  <button
                    type="button"
                    className="btn btnAccent btnBlock"
                    onClick={goToCheckout}
                  >
                    Finalizar compra
                    <ArrowRight />
                  </button>
                  <p className="cartHint">
                    <Lock /> Vais concluir a compra na página de pagamento seguro.
                  </p>
                </div>
              </>
            )}
          </aside>
        </>
      ) : null}

      {toast ? (
        <div className="toast" role="status" aria-live="polite">
          <span className="toastIcon">
            <Check />
          </span>
          <p>{toast.message}</p>
          <button
            type="button"
            className="toastAction"
            onClick={() => {
              setToast(null);
              openCart();
            }}
          >
            Ver carrinho
          </button>
          <button
            type="button"
            className="toastClose"
            aria-label="Fechar notificação"
            onClick={() => setToast(null)}
          >
            <X />
          </button>
        </div>
      ) : null}
    </>
  );
}

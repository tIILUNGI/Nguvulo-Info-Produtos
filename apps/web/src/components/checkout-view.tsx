"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { getMe, type AuthUser } from "@/lib/auth-api";
import {
  createOrder,
  getPaymentInfo,
  listCatalogProducts,
  payOrder,
  type CatalogProduct,
  type PaymentInfo,
  type PaymentMethod,
} from "@/lib/commerce-api";
import {
  clearCart,
  getCartServerSnapshot,
  getCartSnapshot,
  subscribeCart,
  type CartState,
} from "@/lib/cart";
import { resolveCartProduct, type ResolvedCartProduct } from "@/lib/cart-products";
import { formatKzMinor } from "@/lib/money";
import { useSyncExternalStore } from "react";
import { Logo } from "./brand";
import {
  ArrowRight,
  Bank,
  Check,
  Info,
  Lock,
  MapPin,
  Phone,
  ShieldCheck,
  ShoppingBag,
  X,
} from "./icons";

const FALLBACK_METHODS: Array<{ value: PaymentMethod; label: string }> = [
  { value: "MULTICAIXA_EXPRESS", label: "Multicaixa Express" },
  { value: "BANK_TRANSFER", label: "Transferência bancária" },
];

function normalizePhone(value: string): string {
  return value.replace(/[\s-]+/g, "").replace(/^\+244/, "");
}

function isValidPhone(value: string): boolean {
  return /^9\d{8}$/.test(normalizePhone(value));
}

export function CheckoutView() {
  const pathname = usePathname();
  const inDashboard = pathname?.startsWith('/conta');
  const router = useRouter();
  const cart = useSyncExternalStore(subscribeCart, getCartSnapshot, getCartServerSnapshot);

  const [user, setUser] = useState<AuthUser | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo | null>(null);
  const [catalogProducts, setCatalogProducts] = useState<CatalogProduct[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const checkoutPath = inDashboard ? "/conta/checkout" : "/checkout";
  const loginHref = `/login?redirect=${encodeURIComponent(checkoutPath)}`;
  const registerHref = `/login?modo=registo&redirect=${encodeURIComponent(checkoutPath)}`;

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("MULTICAIXA_EXPRESS");
  const [phone, setPhone] = useState("");
  const [deliveryName, setDeliveryName] = useState("");
  const [deliveryPhone, setDeliveryPhone] = useState("");
  const [province, setProvince] = useState("Luanda");
  const [city, setCity] = useState("");
  const [address1, setAddress1] = useState("");
  const [address2, setAddress2] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [completedOrderId, setCompletedOrderId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      const [me, info, catalog] = await Promise.all([
        getMe(),
        getPaymentInfo(),
        listCatalogProducts(),
      ]);
      if (!active) return;
      if (me.ok) {
        setUser(me.data.user);
        setDeliveryName(me.data.user.name);
      } else {
        setUser(null);
      }
      if (info.ok) {
        setPaymentInfo(info.data);
        if (info.data.methods[0]) setPaymentMethod(info.data.methods[0].value);
      }
      if (catalog.ok) {
        setCatalogProducts(catalog.data.products);
      }
      setCatalogLoading(false);
      setLoadingUser(false);
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  type CheckoutItem = {
    slug: string;
    quantity: number;
    product: ResolvedCartProduct;
    lineTotalMinor: number;
  };

  const items = useMemo<CheckoutItem[]>(() => {
    return Object.entries(cart as CartState)
      .filter(([, quantity]) => quantity > 0)
      .map(([slug, quantity]) => {
        const resolved = resolveCartProduct(slug, catalogProducts);
        const product: ResolvedCartProduct = resolved ?? {
          slug,
          title: slug,
          image: "/images/prod-design.jpg",
          seller: "NGuvulo",
          typeLabel: "Produto",
          delivery: "Entrega digital",
          priceMinor: 0,
          physical: false,
        };
        return { slug, quantity, product, lineTotalMinor: product.priceMinor * quantity };
      });
  }, [cart, catalogProducts]);

  const subtotalMinor = items.reduce((sum, item) => sum + item.lineTotalMinor, 0);
  const hasPhysicalItems = items.some((item) => item.product.physical);
  const methods = paymentInfo?.methods?.length ? paymentInfo.methods : FALLBACK_METHODS;

  function validate(): Record<string, string> {
    const next: Record<string, string> = {};
    if (items.length === 0 && !completedOrderId) next.cart = "O carrinho está vazio.";
    if (paymentMethod === "MULTICAIXA_EXPRESS" && !isValidPhone(phone)) {
      next.phone = "Indica um número Multicaixa Express válido (9 dígitos).";
    }
    if (hasPhysicalItems) {
      if (deliveryName.trim().length < 2) next.deliveryName = "Indica o nome do destinatário.";
      if (!isValidPhone(deliveryPhone)) next.deliveryPhone = "Indica um telefone de entrega válido (9 dígitos).";
      if (province.trim().length < 2) next.province = "Indica a província.";
      if (city.trim().length < 2) next.city = "Indica o município ou cidade.";
      if (address1.trim().length < 5) next.address1 = "Indica o endereço de entrega.";
    }
    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setError(null);
    const nextErrors = validate();
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const payload = {
        items: items.map((item) => ({ slug: item.slug, quantity: item.quantity })),
        paymentMethod,
        ...(phone.trim() ? { customerPhone: normalizePhone(phone) } : {}),
        ...(hasPhysicalItems
          ? {
              delivery: {
                fullName: deliveryName.trim(),
                phone: normalizePhone(deliveryPhone),
                province: province.trim(),
                city: city.trim(),
                address1: address1.trim(),
                ...(address2.trim() ? { address2: address2.trim() } : {}),
              },
            }
          : {}),
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      };

      const created = await createOrder(payload);
      if (!created.ok) {
        if (created.status === 401) {
          router.push(loginHref);
          return;
        }
        setError(created.message);
        return;
      }

      const paid = await payOrder(created.data.order.id);
      if (!paid.ok) {
        if (paid.status === 401) {
          router.push(loginHref);
          return;
        }
        setError(paid.message || "A encomenda foi criada, mas o pagamento não foi confirmado. Podes tentar novamente na tua conta.");
        router.push(`/conta/encomendas/${created.data.order.id}`);
        return;
      }

      clearCart();
      setCompletedOrderId(paid.data.order.id);
      router.replace(`/conta/encomendas/${paid.data.order.id}?confirmado=1`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="checkoutPage">
      <header className="accountHeader">
        <div className="container accountHeaderInner">
          <Logo />
          <div className="accountHeaderActions">
            <Link className="accountHeaderLink" href={inDashboard ? '/conta/catalogo' : '/#catalogo'}>
              Voltar à loja
            </Link>
          </div>
        </div>
      </header>

      <main className="container checkoutMain">
        <div className="checkoutHead">
          <span className="eyebrow">Finalizar compra</span>
          <h1>Concluir a tua encomenda</h1>
          <p>Revê os produtos, escolhe o método de pagamento e confirma a compra.</p>
        </div>

        {loadingUser || catalogLoading ? (
          <div className="accountLoading" role="status">
            <span className="btnSpinner btnSpinnerDark" aria-hidden="true" />
            A preparar o checkout...
          </div>
        ) : items.length === 0 && !completedOrderId ? (
          <div className="accountCard checkoutGate">
            <span className="accountSectionIcon"><ShoppingBag /></span>
            <h2>O teu carrinho está vazio</h2>
            <p>Adiciona produtos ao carrinho para concluir uma compra.</p>
            <div className="accountErrorActions">
              <Link className="btn btnAccent" href={inDashboard ? '/conta/catalogo' : '/#catalogo'}>
                Explorar produtos
                <ArrowRight />
              </Link>
            </div>
          </div>
        ) : !user ? (
          <div className="checkoutGateWrap">
            <div className="checkoutGateCard">
              <div className="checkoutGateVisual" aria-hidden="true">
                <div className="checkoutGateOrb checkoutGateOrbA" />
                <div className="checkoutGateOrb checkoutGateOrbB" />
                <div className="checkoutGateCartStage">
                  <div className="checkoutGateBag">
                    <ShoppingBag />
                  </div>
                  <div className="checkoutGateFloat checkoutGateFloatA">
                    <ShieldCheck />
                    <span>Compra segura</span>
                  </div>
                  <div className="checkoutGateFloat checkoutGateFloatB">
                    <Check />
                    <span>Acesso à tua conta</span>
                  </div>
                </div>
                <div className="checkoutGateMiniList">
                  {items.slice(0, 2).map(({ product, quantity, lineTotalMinor }) => (
                    <div className="checkoutGateMiniItem" key={product.slug}>
                      <div className="checkoutGateMiniMedia">
                        <Image src={product.image} alt="" fill sizes="44px" className="checkoutItemImg" />
                      </div>
                      <div className="checkoutGateMiniBody">
                        <strong>{product.title}</strong>
                        <span>Qtd. {quantity}</span>
                      </div>
                      <span className="checkoutGateMiniPrice">{formatKzMinor(lineTotalMinor)}</span>
                    </div>
                  ))}
                  {items.length > 2 ? (
                    <p className="checkoutGateMore">+ {items.length - 2} {items.length - 2 === 1 ? "outro artigo" : "outros artigos"}</p>
                  ) : null}
                </div>
              </div>

              <div className="checkoutGateContent">
                <span className="eyebrow">Quase lá</span>
                <h2>Entra para finalizar a tua compra</h2>
                <p className="checkoutGateLead">
                  Para concluir a encomenda com segurança, entra na tua conta NGuvulo ou cria uma conta nova. O teu carrinho fica guardado.
                </p>

                <div className="checkoutGateSummary">
                  <div className="checkoutGateSummaryRow">
                    <span>Artigos</span>
                    <strong>{items.reduce((n, i) => n + i.quantity, 0)}</strong>
                  </div>
                  <div className="checkoutGateSummaryRow">
                    <span>Total</span>
                    <strong>{formatKzMinor(subtotalMinor)}</strong>
                  </div>
                </div>

                <div className="checkoutGateActions">
                  <Link className="btn btnAccent btnBlock checkoutGatePrimary" href={loginHref}>
                    Entrar para finalizar
                    <ArrowRight />
                  </Link>
                  <Link className="btn btnOutline btnBlock" href={registerHref}>
                    Criar conta
                  </Link>
                </div>

                <ul className="checkoutGateTrust">
                  <li><Lock /> <span>Dados e pagamento protegidos</span></li>
                  <li><ShoppingBag /> <span>Carrinho guardado neste dispositivo</span></li>
                  <li><ShieldCheck /> <span>Encomenda associada à tua conta</span></li>
                </ul>
              </div>
            </div>
          </div>
        ) : completedOrderId ? (
          <div className="accountCard checkoutGate">
            <span className="accountSectionIcon"><Check /></span>
            <h2>Pagamento confirmado</h2>
            <p>A tua encomenda foi registada. Estamos a abrir os detalhes.</p>
            <div className="accountErrorActions">
              <Link className="btn btnAccent" href={`/conta/encomendas/${completedOrderId}?confirmado=1`}>
                Ver encomenda
                <ArrowRight />
              </Link>
            </div>
          </div>
        ) : (
          <div className="checkoutGrid">
            <form className="checkoutForm" onSubmit={handleSubmit} noValidate>
              <section className="accountCard">
                <div className="accountCardHead">
                  <span className="accountSectionIcon"><Check /></span>
                  <div>
                    <h2>Contacto</h2>
                    <p>A encomenda será associada à tua conta.</p>
                  </div>
                </div>
                <div className="checkoutFields">
                  <div className="field">
                    <label>Nome</label>
                    <div className="inputWrap"><input value={user.name} readOnly /></div>
                  </div>
                  <div className="field">
                    <label>Email</label>
                    <div className="inputWrap"><input value={user.email} readOnly /></div>
                  </div>
                  <div className="field">
                    <label htmlFor="checkout-phone">Telefone {paymentMethod === "MULTICAIXA_EXPRESS" ? "(Multicaixa Express)" : "(opcional)"}</label>
                    <div className={`inputWrap${fieldErrors.phone ? " hasError" : ""}`}>
                      <Phone />
                      <input id="checkout-phone" inputMode="tel" placeholder="9XXXXXXXX" value={phone} onChange={(e) => { setPhone(e.target.value); setFieldErrors((p) => ({...p, phone: ""})); }} />
                    </div>
                    {fieldErrors.phone ? <p className="fieldError"><X />{fieldErrors.phone}</p> : null}
                  </div>
                </div>
              </section>

              {hasPhysicalItems ? (
                <section className="accountCard">
                  <div className="accountCardHead">
                    <span className="accountSectionIcon"><MapPin /></span>
                    <div>
                      <h2>Entrega</h2>
                      <p>Necessária para os produtos físicos do carrinho.</p>
                    </div>
                  </div>
                  <div className="checkoutFields checkoutFieldsTwo">
                    <div className="field">
                      <label htmlFor="delivery-name">Nome do destinatário</label>
                      <div className={`inputWrap${fieldErrors.deliveryName ? " hasError" : ""}`}>
                        <input id="delivery-name" value={deliveryName} onChange={(e) => { setDeliveryName(e.target.value); setFieldErrors((p) => ({...p, deliveryName: ""})); }} placeholder="Nome completo" />
                      </div>
                      {fieldErrors.deliveryName ? <p className="fieldError"><X />{fieldErrors.deliveryName}</p> : null}
                    </div>
                    <div className="field">
                      <label htmlFor="delivery-phone">Telefone de entrega</label>
                      <div className={`inputWrap${fieldErrors.deliveryPhone ? " hasError" : ""}`}>
                        <input id="delivery-phone" inputMode="tel" value={deliveryPhone} onChange={(e) => { setDeliveryPhone(e.target.value); setFieldErrors((p) => ({...p, deliveryPhone: ""})); }} placeholder="9XXXXXXXX" />
                      </div>
                      {fieldErrors.deliveryPhone ? <p className="fieldError"><X />{fieldErrors.deliveryPhone}</p> : null}
                    </div>
                    <div className="field">
                      <label htmlFor="delivery-province">Província</label>
                      <div className={`inputWrap${fieldErrors.province ? " hasError" : ""}`}>
                        <input id="delivery-province" value={province} onChange={(e) => { setProvince(e.target.value); setFieldErrors((p) => ({...p, province: ""})); }} placeholder="Luanda" />
                      </div>
                      {fieldErrors.province ? <p className="fieldError"><X />{fieldErrors.province}</p> : null}
                    </div>
                    <div className="field">
                      <label htmlFor="delivery-city">Município / cidade</label>
                      <div className={`inputWrap${fieldErrors.city ? " hasError" : ""}`}>
                        <input id="delivery-city" value={city} onChange={(e) => { setCity(e.target.value); setFieldErrors((p) => ({...p, city: ""})); }} placeholder="Talatona" />
                      </div>
                      {fieldErrors.city ? <p className="fieldError"><X />{fieldErrors.city}</p> : null}
                    </div>
                    <div className="field checkoutFieldFull">
                      <label htmlFor="delivery-address1">Endereço</label>
                      <div className={`inputWrap${fieldErrors.address1 ? " hasError" : ""}`}>
                        <input id="delivery-address1" value={address1} onChange={(e) => { setAddress1(e.target.value); setFieldErrors((p) => ({...p, address1: ""})); }} placeholder="Rua, bairro, número / condomínio" />
                      </div>
                      {fieldErrors.address1 ? <p className="fieldError"><X />{fieldErrors.address1}</p> : null}
                    </div>
                    <div className="field checkoutFieldFull">
                      <label htmlFor="delivery-address2">Referência (opcional)</label>
                      <div className="inputWrap">
                        <input id="delivery-address2" value={address2} onChange={(e) => setAddress2(e.target.value)} placeholder="Ponto de referência" />
                      </div>
                    </div>
                  </div>
                </section>
              ) : (
                <section className="accountCard">
                  <div className="accountCardHead">
                    <span className="accountSectionIcon"><ShieldCheck /></span>
                    <div>
                      <h2>Entrega digital</h2>
                      <p>Os produtos deste carrinho são digitais. O acesso é disponibilizado após confirmação do pagamento.</p>
                    </div>
                  </div>
                </section>
              )}

              <section className="accountCard">
                <div className="accountCardHead">
                  <span className="accountSectionIcon"><Bank /></span>
                  <div>
                    <h2>Pagamento</h2>
                    <p>Seleciona como queres pagar.</p>
                  </div>
                </div>
                <div className="paymentMethods">
                  {methods.map((method) => (
                    <label key={method.value} className={`paymentMethod${paymentMethod === method.value ? " isSelected" : ""}`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.value}
                        checked={paymentMethod === method.value}
                        onChange={() => setPaymentMethod(method.value)}
                      />
                      <span className="paymentMethodRadio" aria-hidden="true" />
                      <span className="paymentMethodBody">
                        <strong>{method.label}</strong>
                        <span>
                          {method.value === "MULTICAIXA_EXPRESS"
                            ? "Confirmação pelo número de telefone."
                            : "Confirmação por referência de transferência."}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
                <div className="checkoutNotice" role="status">
                  <Info />
                  <p>
                    Pagamento de demonstração: ao confirmar, a encomenda é registada e marcada como paga automaticamente para testes. A integração com gateway real pode ser ligada depois sem alterar o fluxo.
                  </p>
                </div>
              </section>

              {error ? (
                <div className="authStatus isError" role="alert">
                  <span className="authStatusIcon"><X /></span>
                  <p>{error}</p>
                </div>
              ) : null}

              <button type="submit" className="btn btnAccent btnBlock checkoutSubmit" disabled={submitting}>
                {submitting ? <span className="btnSpinner" aria-hidden="true" /> : null}
                {submitting ? "A processar..." : `Confirmar e pagar ${formatKzMinor(subtotalMinor)}`}
                {!submitting ? <ArrowRight /> : null}
              </button>
              <p className="authSecurity"><Lock /> Pagamento e dados tratados com segurança.</p>
            </form>

            <aside className="accountCard checkoutSummary">
              <div className="accountCardHead">
                <span className="accountSectionIcon"><ShoppingBag /></span>
                <div>
                  <h2>Resumo</h2>
                  <p>{items.reduce((n, i) => n + i.quantity, 0)} {items.reduce((n, i) => n + i.quantity, 0) === 1 ? "artigo" : "artigos"}</p>
                </div>
              </div>
              <ul className="checkoutItems">
                {items.map(({ product, quantity, lineTotalMinor }) => (
                  <li key={product.slug} className="checkoutItem">
                    <div className="checkoutItemMedia">
                      <Image src={product.image} alt={product.title} fill sizes="72px" className="checkoutItemImg" />
                    </div>
                    <div className="checkoutItemBody">
                      <strong>{product.title}</strong>
                      <span>{product.delivery} · Qtd. {quantity}</span>
                    </div>
                    <span className="checkoutItemPrice">{formatKzMinor(lineTotalMinor)}</span>
                  </li>
                ))}
              </ul>
              <div className="checkoutTotals">
                <div className="checkoutTotalRow"><span>Subtotal</span><strong>{formatKzMinor(subtotalMinor)}</strong></div>
                <div className="checkoutTotalRow"><span>Entrega</span><strong>{hasPhysicalItems ? "A combinar" : "Digital"}</strong></div>
                <div className="checkoutTotalRow isMain"><span>Total</span><strong>{formatKzMinor(subtotalMinor)}</strong></div>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}

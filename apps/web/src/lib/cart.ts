export type CartState = Record<string, number>;

export const CART_STORAGE_KEY = "nguvulo.cart.v1";
export const MAX_ITEM_QUANTITY = 10;

const EMPTY_CART: CartState = Object.freeze({});
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

let currentCart: CartState = EMPTY_CART;
let storageLoaded = false;
const listeners = new Set<() => void>();

function sanitizeCart(value: unknown): CartState {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return EMPTY_CART;
  }

  const next: Record<string, number> = {};
  for (const [key, rawQuantity] of Object.entries(value as Record<string, unknown>)) {
    if (!SLUG_PATTERN.test(key)) {
      continue;
    }
    const quantity = typeof rawQuantity === "number" ? Math.trunc(rawQuantity) : NaN;
    if (!Number.isFinite(quantity) || quantity <= 0) {
      continue;
    }
    next[key] = Math.min(MAX_ITEM_QUANTITY, quantity);
  }

  return Object.keys(next).length > 0 ? next : EMPTY_CART;
}

function readStorage(): CartState {
  if (typeof window === "undefined") {
    return EMPTY_CART;
  }
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      return EMPTY_CART;
    }
    return sanitizeCart(JSON.parse(raw));
  } catch {
    return EMPTY_CART;
  }
}

function ensureLoaded(): void {
  if (storageLoaded || typeof window === "undefined") {
    return;
  }
  storageLoaded = true;
  currentCart = readStorage();
}

function emit(): void {
  for (const listener of listeners) {
    listener();
  }
}

function persist(next: CartState): void {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // O carrinho continua disponível durante a sessão atual.
  }
}

function commit(next: CartState): void {
  currentCart = next;
  storageLoaded = true;
  persist(next);
  emit();
}

function updateQuantity(slug: string, updater: (current: number) => number): void {
  ensureLoaded();
  const previousQuantity = currentCart[slug] ?? 0;
  const nextQuantity = Math.min(MAX_ITEM_QUANTITY, Math.max(0, updater(previousQuantity)));

  if (nextQuantity === previousQuantity) {
    return;
  }

  if (nextQuantity === 0) {
    const next = { ...currentCart };
    delete next[slug];
    commit(Object.keys(next).length > 0 ? next : EMPTY_CART);
    return;
  }

  commit({ ...currentCart, [slug]: nextQuantity });
}

export function subscribeCart(listener: () => void): () => void {
  ensureLoaded();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getCartSnapshot(): CartState {
  ensureLoaded();
  return currentCart;
}

export function getCartServerSnapshot(): CartState {
  return EMPTY_CART;
}

export function addCartItem(slug: string, quantity = 1): void {
  updateQuantity(slug, (current) => current + quantity);
}

export function changeCartItemQuantity(slug: string, delta: number): void {
  updateQuantity(slug, (current) => current + delta);
}

export function setCartItemQuantity(slug: string, quantity: number): void {
  updateQuantity(slug, () => quantity);
}

export function removeCartItem(slug: string): void {
  ensureLoaded();
  if (!(slug in currentCart)) {
    return;
  }
  const next = { ...currentCart };
  delete next[slug];
  commit(Object.keys(next).length > 0 ? next : EMPTY_CART);
}

export function clearCart(): void {
  storageLoaded = true;
  currentCart = EMPTY_CART;
  try {
    window.localStorage.removeItem(CART_STORAGE_KEY);
  } catch {
    // Ignora falhas de armazenamento.
  }
  emit();
}

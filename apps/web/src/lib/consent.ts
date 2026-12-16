export type ConsentValue = "granted" | "denied" | "unset";

export const CONSENT_STORAGE_KEY = "nguvulo.consent.v1";

let currentConsent: ConsentValue = "unset";
let storageLoaded = false;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

function readStorage(): ConsentValue {
  if (typeof window === "undefined") {
    return "unset";
  }
  try {
    const stored = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (stored === "granted" || stored === "denied") {
      return stored;
    }
  } catch {
    // Storage can be unavailable in private browsing modes.
  }
  return "unset";
}

function ensureLoaded(): void {
  if (storageLoaded || typeof window === "undefined") {
    return;
  }
  storageLoaded = true;
  currentConsent = readStorage();
}

export function subscribeConsent(listener: () => void): () => void {
  ensureLoaded();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getConsentSnapshot(): ConsentValue {
  ensureLoaded();
  return currentConsent;
}

export function getConsentServerSnapshot(): ConsentValue {
  return "unset";
}

export function setConsent(value: Exclude<ConsentValue, "unset">): void {
  currentConsent = value;
  storageLoaded = true;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, value);
  } catch {
    // The choice still applies for the current page view.
  }
  emit();
}

export function openConsentPreferences(): void {
  currentConsent = "unset";
  storageLoaded = true;
  emit();
}

import { act } from "react";
import type { ComponentProps } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createNovaConsent,
  defaultNovaConsentCategories,
  grantedNovaConsentCategories,
  NOVA_CONSENT_CHANGED_EVENT,
  NOVA_CONSENT_OPEN_PREFERENCES_EVENT,
  NOVA_CONSENT_READY_EVENT,
  NOVA_CONSENT_STORAGE_KEY
} from "./consent";
import { NovaConsentBanner, type NovaCookieDeclaration } from "./nova-consent-banner";

let container: HTMLDivElement;
let root: Root | null;

beforeEach(() => {
  const storage = new Map<string, string>();
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: {
      clear: () => storage.clear(),
      getItem: (key: string) => storage.get(key) ?? null,
      removeItem: (key: string) => storage.delete(key),
      setItem: (key: string, value: string) => storage.set(key, value)
    }
  });
  window.localStorage.clear();
  window.NovaConsent = undefined;
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  const currentRoot = root;
  if (currentRoot) act(() => currentRoot.unmount());
  root = null;
  container?.remove();
  vi.restoreAllMocks();
});

describe("NovaConsentBanner", () => {
  it("defaults EU/regulated first visits to denied and shows the banner", async () => {
    const ready = vi.fn();
    window.addEventListener(NOVA_CONSENT_READY_EVENT, ready);

    await renderBanner({ countryCode: "PL" });

    expect(window.NovaConsent?.basis).toBe("default_deny");
    expect(window.NovaConsent?.region).toEqual({
      countryCode: "PL",
      classification: "regulated"
    });
    expect(window.NovaConsent?.categories).toEqual(defaultNovaConsentCategories);
    expect(window.localStorage.getItem(NOVA_CONSENT_STORAGE_KEY)).toBeNull();
    expect(container.textContent).toContain("This website uses cookies");
    expect(container.textContent).toContain("Allow all");
    expect(container.textContent).toContain("Cookie settings");
    expect(ready).toHaveBeenCalledTimes(1);
  });

  it("treats unknown regions as strict default-deny and shows the banner", async () => {
    await renderBanner();

    expect(window.NovaConsent?.basis).toBe("default_deny");
    expect(window.NovaConsent?.region.classification).toBe("unknown");
    expect(window.NovaConsent?.categories.analytics).toBe(false);
    expect(container.textContent).toContain("This website uses cookies");
  });

  it("auto-grants non-regulated first visits, stores regional consent, and shows no banner", async () => {
    await renderBanner({ countryCode: "US" });

    expect(window.NovaConsent?.basis).toBe("regional_default");
    expect(window.NovaConsent?.region).toEqual({
      countryCode: "US",
      classification: "non_regulated"
    });
    expect(window.NovaConsent?.categories).toEqual(grantedNovaConsentCategories);
    expect(container.textContent).not.toContain("This website uses cookies");

    const stored = JSON.parse(window.localStorage.getItem(NOVA_CONSENT_STORAGE_KEY) ?? "{}");
    expect(stored.basis).toBe("regional_default");
    expect(stored.categories).toEqual(grantedNovaConsentCategories);
  });

  it("applies configured analytics-only defaults outside the EEA and UK", async () => {
    await renderBanner({
      countryCode: "CH",
      regionPolicy: "eea_uk",
      nonRegulatedCategories: { analytics: true, marketing: false, preferences: false }
    });

    expect(window.NovaConsent?.region.classification).toBe("non_regulated");
    expect(window.NovaConsent?.categories).toEqual({
      necessary: true,
      analytics: true,
      marketing: false,
      preferences: false
    });
    expect(container.textContent).not.toContain("This website uses cookies");
  });

  it("keeps a stored explicit choice instead of replacing it with a regional default", async () => {
    const stored = createNovaConsent(defaultNovaConsentCategories, {
      basis: "user_choice",
      countryCode: "PL"
    });
    window.localStorage.setItem(NOVA_CONSENT_STORAGE_KEY, JSON.stringify(stored));

    await renderBanner({ countryCode: "US" });

    expect(window.NovaConsent?.basis).toBe("user_choice");
    expect(window.NovaConsent?.region.countryCode).toBe("PL");
    expect(window.NovaConsent?.categories.analytics).toBe(false);
    expect(container.textContent).toContain("Cookie preferences");
    expect(container.textContent).not.toContain("This website uses cookies");
  });

  it("opens settings with optional toggles enabled by default without storing consent", async () => {
    await renderBanner({ countryCode: "DE" });
    clickButton("Cookie settings");

    expect(window.localStorage.getItem(NOVA_CONSENT_STORAGE_KEY)).toBeNull();
    expect(container.textContent).toContain("Consent");
    expect(container.textContent).toContain("Details");
    expect(container.textContent).toContain("About");
    expect(switchControl("Analytics").getAttribute("aria-checked")).toBe("true");
    expect(switchControl("Marketing").getAttribute("aria-checked")).toBe("true");
    expect(switchControl("Preferences").getAttribute("aria-checked")).toBe("true");
    expect(container.textContent).toContain("Deny");
    expect(container.textContent).toContain("Allow selection");
  });

  it("stores partial choices from settings", async () => {
    await renderBanner({ countryCode: "DE" });
    clickButton("Cookie settings");
    clickSwitch("Analytics");
    clickButton("Allow selection");

    const stored = JSON.parse(window.localStorage.getItem(NOVA_CONSENT_STORAGE_KEY) ?? "{}");
    expect(stored.basis).toBe("user_choice");
    expect(stored.categories.analytics).toBe(false);
    expect(stored.categories.marketing).toBe(true);
    expect(stored.categories.preferences).toBe(true);
  });

  it("supports withdrawal after regional auto-grant", async () => {
    const changed = vi.fn();
    window.addEventListener(NOVA_CONSENT_CHANGED_EVENT, changed);

    await renderBanner({ countryCode: "US" });

    act(() => {
      window.dispatchEvent(new CustomEvent(NOVA_CONSENT_OPEN_PREFERENCES_EVENT));
    });
    clickButton("Deny");

    const stored = JSON.parse(window.localStorage.getItem(NOVA_CONSENT_STORAGE_KEY) ?? "{}");
    expect(stored.basis).toBe("user_choice");
    expect(stored.categories).toEqual(defaultNovaConsentCategories);
    expect(window.NovaConsent?.categories.analytics).toBe(false);
    expect(changed).toHaveBeenCalledTimes(1);
  });

  it("renders cookie and vendor declarations with category counts", async () => {
    const declarations: NovaCookieDeclaration[] = [
      {
        category: "analytics",
        name: "_ph_id",
        vendor: "PostHog",
        purpose: "Anonymous product analytics.",
        duration: "1 year"
      },
      {
        category: "marketing",
        name: "_gcl_au",
        vendor: "Google",
        purpose: "Ad conversion measurement.",
        duration: "90 days"
      }
    ];

    await renderBanner({
      countryCode: "FR",
      cookieDeclarations: declarations,
      cookieDeclarationLastUpdated: "14/06/2026"
    });
    clickButton("Show details");

    expect(container.textContent).toContain("PostHog");
    expect(container.textContent).toContain("_ph_id");
    expect(container.textContent).toContain("Google");
    expect(container.textContent).toContain("Cookie declaration last updated on 14/06/2026");
  });

  it("localizes settings and can hide technical cookie declarations", async () => {
    const declarations: NovaCookieDeclaration[] = [
      {
        category: "necessary",
        name: "__session",
        vendor: "Example Auth",
        purpose: "Secure sign-in.",
        duration: "Session"
      }
    ];

    await renderBanner({
      countryCode: "PL",
      locale: "pl",
      settingsButtonLabel: "Ustawienia cookies",
      showCookieDeclarations: false,
      cookieDeclarations: declarations
    });
    clickButton("Ustawienia cookies");

    expect(container.textContent).toContain("Zgoda");
    expect(container.textContent).toContain("Szczegóły");
    expect(container.textContent).toContain("Informacje");
    expect(container.textContent).toContain("Niezbędne");
    expect(container.textContent).toContain("Analityczne");
    expect(container.textContent).not.toContain("Necessary");
    expect(container.textContent).not.toContain("__session");
    expect(container.textContent).not.toContain("Example Auth");
    expect(container.querySelector('[aria-label="Ustawienia plików cookies"]')).not.toBeNull();
    expect(container.querySelector('[aria-label="Analityczne cookies"]')).not.toBeNull();
  });

  it("supports a compact settings presentation with collapsed categories and no inline badges", async () => {
    const declarations: NovaCookieDeclaration[] = [{
      category: "necessary",
      name: "nova_consent",
      vendor: "Nova Group",
      purpose: "Store privacy choices.",
      duration: "1 year"
    }];

    await renderBanner({
      countryCode: "PL",
      showDetailsButton: false,
      showCategoryCounts: false,
      showInlineDeclarations: false,
      initiallyExpandedCategories: [],
      cookieDeclarations: declarations
    });

    expect(container.textContent).not.toContain("Show details");
    clickButton("Cookie settings");

    const necessary = container.querySelector('button[aria-controls="nova-cookie-category-necessary"]');
    expect(necessary?.getAttribute("aria-expanded")).toBe("false");
    expect(container.textContent).not.toContain("Necessary cookies help make a website usable");
    expect(container.textContent).not.toContain("Nova Group: nova_consent");

    act(() => (necessary as HTMLButtonElement).click());
    expect(necessary?.getAttribute("aria-expanded")).toBe("true");
    expect(container.textContent).toContain("Necessary cookies help make a website usable");
    expect(container.textContent).not.toContain("Nova Group: nova_consent");
  });
});

async function renderBanner(props: ComponentProps<typeof NovaConsentBanner> = {}) {
  await act(async () => {
    root!.render(<NovaConsentBanner brandName="Example" {...props} />);
  });
  await flushMicrotasks();
}

function clickButton(label: string) {
  const button = Array.from(container.querySelectorAll("button")).find((candidate) => {
    const textContent = candidate.textContent?.trim();
    return textContent === label || textContent?.startsWith(label);
  });
  if (!button) throw new Error(`Button not found: ${label}`);
  act(() => button.click());
}

function switchControl(label: string) {
  const control = container.querySelector(`button[role="switch"][aria-label="${label} cookies"]`);
  if (!(control instanceof HTMLButtonElement)) throw new Error(`Switch not found: ${label}`);
  return control;
}

function clickSwitch(label: string) {
  act(() => switchControl(label).click());
}

async function flushMicrotasks() {
  await act(async () => {
    await Promise.resolve();
  });
}

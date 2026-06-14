import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createNovaConsent, defaultNovaConsentCategories, grantedNovaConsentCategories, NOVA_CONSENT_CHANGED_EVENT, NOVA_CONSENT_READY_EVENT } from "./consent";
import { NovaConsentScript } from "./vendor-gate";

let container: HTMLDivElement;
let root: Root | null;

beforeEach(() => {
  window.NovaConsent = undefined;
  document.head.querySelectorAll("script[data-nova-consent-category]").forEach((script) => script.remove());
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  const currentRoot = root;
  if (currentRoot) act(() => currentRoot.unmount());
  root = null;
  container?.remove();
  document.head.querySelectorAll("script[data-nova-consent-category]").forEach((script) => script.remove());
});

describe("NovaConsentScript", () => {
  it("does not load vendor scripts before matching category consent", async () => {
    await act(async () => {
      root!.render(<NovaConsentScript category="analytics" src="https://cdn.example.test/analytics.js" id="analytics-vendor" />);
    });

    expect(document.getElementById("analytics-vendor")).toBeNull();

    act(() => {
      window.NovaConsent = createNovaConsent(defaultNovaConsentCategories, {
        basis: "default_deny",
        countryCode: "PL"
      });
      window.dispatchEvent(new CustomEvent(NOVA_CONSENT_READY_EVENT, { detail: window.NovaConsent }));
    });

    expect(document.getElementById("analytics-vendor")).toBeNull();

    act(() => {
      window.NovaConsent = createNovaConsent(grantedNovaConsentCategories, {
        basis: "user_choice",
        countryCode: "PL"
      });
      window.dispatchEvent(new CustomEvent(NOVA_CONSENT_CHANGED_EVENT, { detail: window.NovaConsent }));
    });

    await flushMicrotasks();

    const script = document.getElementById("analytics-vendor");
    expect(script).toBeInstanceOf(HTMLScriptElement);
    expect(script?.getAttribute("data-nova-consent-category")).toBe("analytics");
  });

  it("removes a loaded script when consent is withdrawn if requested", async () => {
    window.NovaConsent = createNovaConsent(grantedNovaConsentCategories, {
      basis: "regional_default",
      countryCode: "US"
    });

    await act(async () => {
      root!.render(<NovaConsentScript category="marketing" src="https://cdn.example.test/ads.js" id="ads-vendor" removeOnRevoke />);
    });

    act(() => {
      window.dispatchEvent(new CustomEvent(NOVA_CONSENT_READY_EVENT, { detail: window.NovaConsent }));
    });
    await flushMicrotasks();
    expect(document.getElementById("ads-vendor")).toBeInstanceOf(HTMLScriptElement);

    act(() => {
      window.NovaConsent = createNovaConsent(defaultNovaConsentCategories, {
        basis: "user_choice",
        countryCode: "US"
      });
      window.dispatchEvent(new CustomEvent(NOVA_CONSENT_CHANGED_EVENT, { detail: window.NovaConsent }));
    });
    await flushMicrotasks();

    expect(document.getElementById("ads-vendor")).toBeNull();
  });
});

async function flushMicrotasks() {
  await act(async () => {
    await Promise.resolve();
  });
}

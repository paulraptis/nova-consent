import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ConsentAndAnalytics } from "./consent-and-analytics";
import { defaultNovaConsentCategories } from "./consent";
import type { NovaCookiesManifest } from "./manifest";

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
  window.NovaTcfConsent = undefined;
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

describe("ConsentAndAnalytics CMP modes", () => {
  it("uses Nova-only mode for advertiser tags with EEA-only regional defaults", async () => {
    await renderConsent({ countryCode: "GB", tcfBridgeEnabled: false });

    expect(window.NovaConsent?.basis).toBe("regional_default");
    expect(window.NovaConsent?.region).toEqual({
      countryCode: "GB",
      classification: "non_regulated"
    });
    expect(container.textContent).not.toContain("This website uses cookies");
  });

  it("suppresses Nova's first-visit banner in Google publisher TCF mode", async () => {
    await renderConsent({
      countryCode: "DE",
      tcfBridgeEnabled: false,
      manifest: {
        ...publisherManifest,
        cmpMode: "google_publisher_tcf"
      }
    });

    expect(window.NovaConsent?.basis).toBe("default_deny");
    expect(window.NovaConsent?.categories).toEqual(defaultNovaConsentCategories);
    expect(container.textContent).not.toContain("This website uses cookies");
    expect(container.textContent).toContain("Cookie preferences");
  });
});

async function renderConsent(props: Parameters<typeof ConsentAndAnalytics>[0] = {}) {
  await act(async () => {
    root!.render(<ConsentAndAnalytics brandName="Example" {...props} />);
  });
  await act(async () => {
    await Promise.resolve();
  });
}

const publisherManifest: NovaCookiesManifest = {
  schemaVersion: 1,
  siteId: "publisher",
  domain: "publisher.example",
  cmpMode: "google_publisher_tcf",
  regionPolicy: "eea_uk_ch",
  copy: {
    version: "2026-06-14"
  },
  legalApproval: {
    approver: "Legal",
    approvedAt: "2026-06-14",
    customCmpPostureApproved: false,
    regionPolicyApproved: true,
    vendorDeclarationApproved: true,
    googlePublisherTcfApproved: true
  },
  googleProducts: ["ad_manager"],
  googleAdDataDisclosureUrl: "https://business.safety.google/privacy/",
  certifiedCmp: {
    provider: "google_privacy_messaging",
    tcfVersion: "2.3"
  },
  adTechProviders: [
    {
      name: "Google",
      categories: ["marketing"],
      products: ["ad_manager"],
      purposes: ["Publisher ad serving"]
    }
  ],
  cookieDeclarationLastUpdated: "14/06/2026",
  cookieDeclarations: [
    {
      category: "marketing",
      name: "__gads",
      vendor: "Google",
      purpose: "Publisher ad serving after certified CMP consent.",
      duration: "13 months"
    }
  ],
  policyUrls: {
    cookie: "/legal/cookies",
    privacy: "/legal/privacy"
  },
  qa: {
    status: "approved",
    evidencePath: "evidence/publisher.md"
  }
};

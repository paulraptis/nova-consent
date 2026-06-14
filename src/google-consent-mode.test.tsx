import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createNovaConsent, defaultNovaConsentCategories, grantedNovaConsentCategories, NOVA_CONSENT_CHANGED_EVENT } from "./consent";
import {
  applyGoogleConsentMode,
  createGoogleConsentModeDefault,
  createGoogleConsentModeDefaultScript,
  GoogleConsentModeBridge,
  mapNovaConsentToGoogleConsentMode
} from "./google-consent-mode";

let container: HTMLDivElement;
let root: Root | null;

beforeEach(() => {
  window.NovaConsent = undefined;
  window.dataLayer = undefined;
  window.gtag = undefined;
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

describe("Google Consent Mode v2 helpers", () => {
  it("maps Nova categories to Google Consent Mode v2 signals", () => {
    expect(mapNovaConsentToGoogleConsentMode(defaultNovaConsentCategories)).toEqual({
      ad_storage: "denied",
      analytics_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      functionality_storage: "denied",
      personalization_storage: "denied",
      security_storage: "granted"
    });

    expect(mapNovaConsentToGoogleConsentMode(grantedNovaConsentCategories)).toEqual({
      ad_storage: "granted",
      analytics_storage: "granted",
      ad_user_data: "granted",
      ad_personalization: "granted",
      functionality_storage: "granted",
      personalization_storage: "granted",
      security_storage: "granted"
    });
  });

  it("creates denied defaults for regulated and unknown regions", () => {
    expect(createGoogleConsentModeDefault("PL")).toMatchObject({
      ad_storage: "denied",
      analytics_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      security_storage: "granted",
      ads_data_redaction: true,
      url_passthrough: false,
      wait_for_update: 500
    });

    expect(createGoogleConsentModeDefault()).toMatchObject({
      ad_storage: "denied",
      analytics_storage: "denied"
    });
  });

  it("creates granted defaults for non-regulated regions", () => {
    expect(createGoogleConsentModeDefault("US")).toMatchObject({
      ad_storage: "granted",
      analytics_storage: "granted",
      ad_user_data: "granted",
      ad_personalization: "granted",
      functionality_storage: "granted",
      personalization_storage: "granted",
      security_storage: "granted"
    });
    expect(createGoogleConsentModeDefault("GB")).toMatchObject({
      ad_storage: "granted",
      analytics_storage: "granted",
      ad_user_data: "granted",
      ad_personalization: "granted"
    });
  });

  it("can opt into stricter site-regulated defaults for UK/CH", () => {
    expect(createGoogleConsentModeDefault("CH", { regionPolicy: "eea_uk_ch" })).toMatchObject({
      ad_storage: "denied",
      analytics_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
  });

  it("returns a before-tag script with v2 fields", () => {
    const script = createGoogleConsentModeDefaultScript("PL");
    expect(script).toContain("window.gtag");
    expect(script).toContain("ad_user_data");
    expect(script).toContain("ad_personalization");
    expect(script).toContain("analytics_storage");
  });

  it("applies consent updates through gtag", () => {
    const gtag = vi.fn();
    window.gtag = gtag;
    const consent = createNovaConsent(grantedNovaConsentCategories, {
      basis: "user_choice",
      countryCode: "US"
    });

    const payload = applyGoogleConsentMode(consent);

    expect(payload.analytics_storage).toBe("granted");
    expect(gtag).toHaveBeenCalledWith("consent", "update", expect.objectContaining({
      analytics_storage: "granted",
      ad_user_data: "granted"
    }));
  });

  it("bridge sends update after a consent choice changes", async () => {
    const gtag = vi.fn();
    window.gtag = gtag;

    await act(async () => {
      root!.render(<GoogleConsentModeBridge />);
    });

    const consent = createNovaConsent(defaultNovaConsentCategories, {
      basis: "user_choice",
      countryCode: "DE"
    });

    act(() => {
      window.NovaConsent = consent;
      window.dispatchEvent(new CustomEvent(NOVA_CONSENT_CHANGED_EVENT, { detail: consent }));
    });

    expect(gtag).toHaveBeenCalledWith("consent", "update", expect.objectContaining({
      analytics_storage: "denied",
      ad_storage: "denied",
      security_storage: "granted"
    }));
  });
});

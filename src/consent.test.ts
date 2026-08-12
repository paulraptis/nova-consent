import { beforeEach, describe, expect, it } from "vitest";
import {
  createNovaConsent,
  createNovaConsentForRegion,
  defaultNovaConsentCategories,
  grantedNovaConsentCategories,
  NOVA_CONSENT_STORAGE_KEY,
  readStoredNovaConsent,
  resolveNovaGoogleSignalRegion,
  resolveNovaConsentRegion
} from "./consent";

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
});

describe("consent model", () => {
  it("classifies every EU, EEA, and UK country as regulated under eea_uk", () => {
    const regulated = [
      "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE",
      "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS",
      "LI", "NO", "GB", "UK", "EU"
    ];
    for (const countryCode of regulated) {
      expect(resolveNovaConsentRegion(countryCode, { regionPolicy: "eea_uk" }).classification, countryCode).toBe("regulated");
    }
  });

  it("classifies EU/EEA/UK/CH as regulated", () => {
    expect(resolveNovaConsentRegion("PL").classification).toBe("regulated");
    expect(resolveNovaConsentRegion("NO").classification).toBe("regulated");
    expect(resolveNovaConsentRegion("GB").classification).toBe("regulated");
    expect(resolveNovaConsentRegion("CH").classification).toBe("regulated");
  });

  it("supports an advertiser-only EEA policy where UK/CH are not stricter than Google's verified-signal expectation", () => {
    expect(resolveNovaConsentRegion("GB", { regionPolicy: "eea_only" })).toEqual({
      countryCode: "GB",
      classification: "non_regulated"
    });
    expect(resolveNovaConsentRegion("CH", { regionPolicy: "eea_only" })).toEqual({
      countryCode: "CH",
      classification: "non_regulated"
    });
    expect(resolveNovaConsentRegion("DE", { regionPolicy: "eea_only" }).classification).toBe("regulated");
  });

  it("supports an exact EEA and UK policy without regulating Switzerland", () => {
    expect(resolveNovaConsentRegion("GB", { regionPolicy: "eea_uk" }).classification).toBe("regulated");
    expect(resolveNovaConsentRegion("UK", { regionPolicy: "eea_uk" }).classification).toBe("regulated");
    expect(resolveNovaConsentRegion("CH", { regionPolicy: "eea_uk" }).classification).toBe("non_regulated");
    expect(resolveNovaConsentRegion("NO", { regionPolicy: "eea_uk" }).classification).toBe("regulated");
  });

  it("classifies non-regulated countries and unknown values", () => {
    expect(resolveNovaConsentRegion("US")).toEqual({
      countryCode: "US",
      classification: "non_regulated"
    });
    expect(resolveNovaConsentRegion()).toEqual({
      classification: "unknown"
    });
    expect(resolveNovaConsentRegion("unknown")).toEqual({
      classification: "unknown"
    });
  });

  it("creates strict default-deny state for regulated and unknown regions", () => {
    expect(createNovaConsentForRegion("DE")).toMatchObject({
      basis: "default_deny",
      categories: defaultNovaConsentCategories,
      region: {
        countryCode: "DE",
        classification: "regulated"
      }
    });
    expect(createNovaConsentForRegion()).toMatchObject({
      basis: "default_deny",
      categories: defaultNovaConsentCategories,
      region: {
        classification: "unknown"
      }
    });
  });

  it("creates regional all-granted state for non-regulated regions", () => {
    expect(createNovaConsentForRegion("US")).toMatchObject({
      basis: "regional_default",
      categories: grantedNovaConsentCategories,
      region: {
        countryCode: "US",
        classification: "non_regulated"
      }
    });
    expect(createNovaConsentForRegion("GB", { regionPolicy: "eea_only" })).toMatchObject({
      basis: "regional_default",
      categories: grantedNovaConsentCategories,
      region: {
        countryCode: "GB",
        classification: "non_regulated"
      }
    });
  });

  it("allows analytics-only regional defaults without changing legacy defaults", () => {
    expect(createNovaConsentForRegion("CH", {
      regionPolicy: "eea_uk",
      nonRegulatedCategories: { analytics: true, marketing: false, preferences: false }
    })).toMatchObject({
      basis: "regional_default",
      categories: {
        necessary: true,
        analytics: true,
        marketing: false,
        preferences: false
      }
    });
    expect(createNovaConsentForRegion("US").categories).toEqual(grantedNovaConsentCategories);
  });

  it("separates advertiser verified-signal and publisher certified-TCF requirements", () => {
    expect(resolveNovaGoogleSignalRegion("DE", "advertiser_tags")).toMatchObject({
      countryCode: "DE",
      requirement: "required"
    });
    expect(resolveNovaGoogleSignalRegion("GB", "advertiser_tags")).toMatchObject({
      countryCode: "GB",
      requirement: "not_expected"
    });
    expect(resolveNovaGoogleSignalRegion("CH", "publisher_ads")).toMatchObject({
      countryCode: "CH",
      requirement: "certified_tcf_required"
    });
    expect(resolveNovaGoogleSignalRegion(undefined, "publisher_ads").requirement).toBe("unknown_strict");
  });

  it("migrates existing v1 stored consent without basis or region as an explicit user choice", () => {
    window.localStorage.setItem(NOVA_CONSENT_STORAGE_KEY, JSON.stringify({
      version: 1,
      categories: {
        necessary: true,
        analytics: true,
        marketing: false,
        preferences: false
      },
      updatedAt: "2026-06-01T00:00:00.000Z"
    }));

    const stored = readStoredNovaConsent();
    expect(stored).toMatchObject({
      basis: "user_choice",
      categories: {
        necessary: true,
        analytics: true,
        marketing: false,
        preferences: false
      },
      region: {
        classification: "unknown"
      }
    });
  });

  it("normalizes stored consent categories and keeps necessary always on", () => {
    const consent = createNovaConsent({
      necessary: true,
      analytics: true,
      marketing: true,
      preferences: false
    }, {
      basis: "user_choice",
      countryCode: "gb"
    });

    expect(consent.region).toEqual({
      countryCode: "GB",
      classification: "regulated"
    });
    expect(consent.categories.necessary).toBe(true);
  });
});

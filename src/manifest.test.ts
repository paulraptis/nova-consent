import { describe, expect, it } from "vitest";
import {
  createNovaAdTechDisclosure,
  createNovaPolicyLinksFromManifest,
  validateNovaCookiesManifest,
  type NovaCookiesManifest
} from "./manifest";

const baseManifest: NovaCookiesManifest = {
  schemaVersion: 1,
  siteId: "example",
  domain: "example.com",
  cmpMode: "nova",
  regionPolicy: "eea_only",
  copy: {
    version: "2026-06-14"
  },
  legalApproval: {
    approver: "Legal",
    approvedAt: "2026-06-14",
    customCmpPostureApproved: true,
    regionPolicyApproved: true,
    vendorDeclarationApproved: true
  },
  googleProducts: ["ga4", "google_ads"],
  googleAdDataDisclosureUrl: "https://business.safety.google/privacy/",
  adTechProviders: [
    {
      name: "Google",
      categories: ["analytics", "marketing"],
      products: ["ga4", "google_ads"],
      purposes: ["Measurement", "Ad conversion reporting"],
      privacyPolicyUrl: "https://policies.google.com/privacy"
    }
  ],
  cookieDeclarationLastUpdated: "14/06/2026",
  cookieDeclarations: [
    {
      category: "analytics",
      name: "_ga",
      vendor: "Google",
      purpose: "Analytics measurement after consent.",
      duration: "2 years"
    }
  ],
  policyUrls: {
    cookie: "/legal/cookies",
    privacy: "/legal/privacy"
  },
  qa: {
    status: "approved",
    evidencePath: "evidence/nova-cookies.md"
  }
};

describe("Nova Cookies manifest", () => {
  it("validates a Nova advertiser-only manifest", () => {
    expect(validateNovaCookiesManifest(baseManifest)).toEqual([]);
  });

  it("requires certified TCF mode for Google publisher ads", () => {
    const issues = validateNovaCookiesManifest({
      ...baseManifest,
      googleProducts: ["ad_manager"]
    });

    expect(issues).toContain("Google publisher ads require google_publisher_tcf or external_certified_tcf CMP mode.");
  });

  it("accepts Google Privacy & messaging as the publisher TCF mode", () => {
    expect(validateNovaCookiesManifest({
      ...baseManifest,
      cmpMode: "google_publisher_tcf",
      regionPolicy: "eea_uk_ch",
      certifiedCmp: {
        provider: "google_privacy_messaging",
        tcfVersion: "2.3"
      },
      legalApproval: {
        ...baseManifest.legalApproval!,
        googlePublisherTcfApproved: true
      },
      googleProducts: ["ad_manager"]
    })).toEqual([]);
  });

  it("requires Google ad-data disclosure when Google ad products are used", () => {
    const issues = validateNovaCookiesManifest({
      ...baseManifest,
      googleAdDataDisclosureUrl: undefined
    });

    expect(issues).toContain("googleAdDataDisclosureUrl is required when Google ad products are used.");
  });

  it("creates policy links and ad-tech disclosure from the manifest", () => {
    expect(createNovaPolicyLinksFromManifest(baseManifest)).toEqual([
      { label: "Cookie policy", href: "/legal/cookies" },
      { label: "Privacy policy", href: "/legal/privacy" }
    ]);
    expect(createNovaPolicyLinksFromManifest(baseManifest, "pl")).toEqual([
      { label: "Polityka cookies", href: "/legal/cookies" },
      { label: "Polityka prywatności", href: "/legal/privacy" }
    ]);
    expect(createNovaAdTechDisclosure(baseManifest)).toMatchObject({
      siteId: "example",
      domain: "example.com",
      googleProducts: ["ga4", "google_ads"],
      providers: [
        {
          name: "Google",
          categories: ["analytics", "marketing"]
        }
      ]
    });
  });
});

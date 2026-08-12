# @nova-group/consent

Reusable Nova Cookies components for low-risk Nova-owned projects and certified-CMP hybrid publisher setups.

Nova Cookies is Nova's preferred in-house consent layer when a project only needs necessary, analytics, marketing, and preference categories. Use Google Privacy & messaging for Google publisher products when it fits the site, a lower-cost certified TCF CMP when certification is the only gap, and Cookiebot or another managed CMP when legal/commercial risk, client requirements, automated scanning, or managed vendor declarations justify it.

## Install

```bash
npm install github:paulraptis/nova-consent#v0.5.0
```

## CMP Modes

- `nova`: Nova Cookies owns the consent UI and vendor gating. Use this for PostHog, GA4, Google Ads, GTM, and non-publisher tracking on low-risk Nova-owned sites.
- `google_publisher_tcf`: Google Privacy & messaging owns certified TCF consent for AdSense, Ad Manager, or AdMob publisher ads in the EEA/UK/Switzerland. Nova Cookies suppresses its first-visit banner, records high-level TCF status from `__tcfapi`, and gates non-Google vendors through local Nova preferences.
- `external_certified_tcf`: Use a lower-cost Google-certified/IAB TCF CMP when Google Privacy & messaging is not enough. Nova Cookies uses the same TCF observer pattern and must not generate its own TCF string.

## Region Policy

- `nova` mode defaults to `eea_only`: EEA and unknown regions default to denied optional categories and show the full-width cookie bar; UK/Switzerland advertiser-tag traffic is not treated as stricter than Google's verified-signal expectation.
- Publisher TCF modes default to `eea_uk_ch`: EEA/UK/Switzerland and unknown regions require certified TCF posture for personalized publisher ads.
- Non-regulated regions auto-grant analytics, marketing, and preferences, persist that regional default, show no cookie bar, and allow later withdrawal through the preferences button.
- A stored explicit user choice always wins over regional defaults.
- Host apps should pass a synchronous country code from the edge/server. On Vercel, use the `x-vercel-ip-country` request header.

Use `regionPolicy="eea_uk"` when consent is required in the EU/EEA and United Kingdom but not Switzerland. `nonRegulatedCategories` can narrow the automatic regional default while the legacy all-granted default remains unchanged:

```tsx
<ConsentAndAnalytics
  regionPolicy="eea_uk"
  nonRegulatedCategories={{ analytics: true, marketing: false, preferences: false }}
/>
```

## Usage

```tsx
import { ConsentAndAnalytics, createGoogleConsentModeDefaultScript } from "@nova-group/consent";

export function ConsentLayer({ countryCode }: { countryCode?: string }) {
  return (
    <ConsentAndAnalytics
      enabled={process.env.NEXT_PUBLIC_NOVA_CONSENT_ENABLED === "1"}
      brandName="Example"
      countryCode={countryCode}
      locale="pl"
      showCookieDeclarations={false}
      googleConsentModeEnabled={Boolean(process.env.NEXT_PUBLIC_GTM_ID || process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID)}
      posthogToken={process.env.NEXT_PUBLIC_POSTHOG_KEY}
      posthogHost={process.env.NEXT_PUBLIC_POSTHOG_HOST}
      cookieDeclarationLastUpdated="14/06/2026"
      cookieDeclarations={[
        {
          category: "analytics",
          name: "_ph_id",
          vendor: "PostHog",
          purpose: "Product analytics after analytics consent.",
          duration: "1 year"
        }
      ]}
    />
  );
}

export function googleConsentModeDefaultScript(countryCode?: string) {
  return createGoogleConsentModeDefaultScript(countryCode);
}
```

Set `locale="pl"` to localize the complete consent and settings interface, including accessibility labels and manifest policy links. Set `showCookieDeclarations={false}` when the public settings view should explain consent categories without displaying technical cookie names; the manifest remains the compliance source of truth.

Place the output of `createGoogleConsentModeDefaultScript(countryCode)` before any GTM, GA4, Google Ads, or other Google tag loader when Google tags are used. The helper defaults to the advertiser-tag `eea_only` posture; pass `{ regionPolicy: "eea_uk_ch" }` only when the site's approved legal policy requires stricter UK/Switzerland defaults.

## Per-Site Manifest

```tsx
import { ConsentAndAnalytics, type NovaCookiesManifest } from "@nova-group/consent";

const novaCookiesManifest: NovaCookiesManifest = {
  schemaVersion: 1,
  siteId: "example",
  domain: "example.com",
  cmpMode: "google_publisher_tcf",
  regionPolicy: "eea_uk_ch",
  copy: { version: "2026-06-14" },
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
  certifiedCmp: { provider: "google_privacy_messaging", tcfVersion: "2.3" },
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
    evidencePath: "docs/qa/nova-cookies.md"
  }
};

export function ConsentLayer({ countryCode }: { countryCode?: string }) {
  return <ConsentAndAnalytics countryCode={countryCode} manifest={novaCookiesManifest} />;
}
```

## Vendor Gating

```tsx
import { NovaConsentScript } from "@nova-group/consent";

export function MarketingPixel() {
  return (
    <NovaConsentScript
      category="marketing"
      id="marketing-pixel"
      src="https://vendor.example/pixel.js"
      removeOnRevoke
    />
  );
}
```

`PostHogConsentBridge` is included in `ConsentAndAnalytics` and initializes PostHog only after analytics consent is granted.

Enable optional PostHog capabilities explicitly with the privacy-safe bridge options:

```tsx
<ConsentAndAnalytics
  posthogOptions={{
    autocapture: true,
    capturePageleave: true,
    captureExceptions: true,
    capturePerformance: true,
    sessionReplay: true,
    maskAllText: true,
    maskAllElementAttributes: true,
    maskAllInputs: true,
    blockSelector: "[data-private], canvas, video"
  }}
/>
```

The bridge respects DNT and Global Privacy Control. Console recording and cross-origin iframe recording remain disabled, and withdrawing analytics consent stops replay and capture.

## Contract

- Storage key: `nova:consent:v1`
- TCF status storage key: `nova:tcf:v1`
- Categories: `necessary`, `analytics`, `marketing`, `preferences`
- CMP modes: `nova`, `google_publisher_tcf`, `external_certified_tcf`
- Basis: `user_choice`, `regional_default`, or `default_deny`
- Region classification: `regulated`, `non_regulated`, or `unknown`
- Events: `NovaConsentReady`, `NovaConsentChanged`, `NovaConsentOpenPreferences`
- TCF status event: `NovaTcfStatus`
- Global state: `window.NovaConsent`
- TCF state: `window.NovaTcfConsent`
- Google Consent Mode v2 fields: `ad_storage`, `analytics_storage`, `ad_user_data`, `ad_personalization`, `functionality_storage`, `personalization_storage`, `security_storage`

## Production Requirements

- Record legal approval for Nova Cookies custom CMP posture, cookie/vendor declarations, and region policy before production.
- Use Google Privacy & messaging or another Google-certified/IAB TCF CMP for AdSense, Ad Manager, or AdMob publisher ads in the EEA/UK/Switzerland. Nova Cookies must not claim to create certified TCF strings.
- Keep a reviewed `nova-cookies.manifest` for every production site, including copy version, legal approver, Google products, ad-tech providers, policy URLs, QA evidence path, and cookie/vendor declarations.
- Keep cookie declarations current; do not ship unclassified vendors unless legal approval explicitly accepts that state.
- Capture QA evidence for EU/regulated, non-regulated, and unknown-region first visits, accept all, deny, partial selection, reopen/withdrawal, Google Consent Mode signals, and network proof that non-essential vendors do not load before consent in regulated/unknown regions.

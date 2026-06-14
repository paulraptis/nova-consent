# @nova-group/consent

Reusable Nova Cookies components for low-risk Nova-owned projects.

Nova Cookies is Nova's preferred in-house consent layer when a project only needs necessary, analytics, marketing, and preference categories. Use Cookiebot or another managed CMP when legal/commercial risk, client requirements, certified CMP posture, automated scanning, or managed vendor declarations justify it.

## Install

```bash
npm install github:paulraptis/nova-consent#v0.3.0
```

## Region Policy

- EU/EEA/UK/CH and unknown regions default to denied optional categories and show the full-width cookie bar.
- Non-regulated regions auto-grant analytics, marketing, and preferences, persist that regional default, show no cookie bar, and allow later withdrawal through the preferences button.
- A stored explicit user choice always wins over regional defaults.
- Host apps should pass a synchronous country code from the edge/server. On Vercel, use the `x-vercel-ip-country` request header.

## Usage

```tsx
import { ConsentAndAnalytics, createGoogleConsentModeDefaultScript } from "@nova-group/consent";

export function ConsentLayer({ countryCode }: { countryCode?: string }) {
  return (
    <ConsentAndAnalytics
      enabled={process.env.NEXT_PUBLIC_NOVA_CONSENT_ENABLED === "1"}
      brandName="Example"
      countryCode={countryCode}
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

Place the output of `createGoogleConsentModeDefaultScript(countryCode)` before any GTM, GA4, Google Ads, or other Google tag loader when Google tags are used.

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

## Contract

- Storage key: `nova:consent:v1`
- Categories: `necessary`, `analytics`, `marketing`, `preferences`
- Basis: `user_choice`, `regional_default`, or `default_deny`
- Region classification: `regulated`, `non_regulated`, or `unknown`
- Events: `NovaConsentReady`, `NovaConsentChanged`, `NovaConsentOpenPreferences`
- Global state: `window.NovaConsent`
- Google Consent Mode v2 fields: `ad_storage`, `analytics_storage`, `ad_user_data`, `ad_personalization`, `functionality_storage`, `personalization_storage`, `security_storage`

## Production Requirements

- Record legal approval for Nova Cookies custom CMP posture, cookie/vendor declarations, and region policy before production.
- Keep cookie declarations current; do not ship unclassified vendors unless legal approval explicitly accepts that state.
- Capture QA evidence for EU/regulated, non-regulated, and unknown-region first visits, accept all, deny, partial selection, reopen/withdrawal, Google Consent Mode signals, and network proof that non-essential vendors do not load before consent in regulated/unknown regions.

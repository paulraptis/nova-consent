# @nova-group/consent

Reusable Nova consent components for low-risk Nova-owned projects.

## Install

```bash
npm install github:paulraptis/nova-consent#v0.2.0
```

## Usage

```tsx
import { ConsentAndAnalytics } from "@nova-group/consent";

export function ConsentLayer() {
  return (
    <ConsentAndAnalytics
      enabled={process.env.NEXT_PUBLIC_NOVA_CONSENT_ENABLED === "1"}
      brandName="Example"
      posthogToken={process.env.NEXT_PUBLIC_POSTHOG_KEY}
      posthogHost={process.env.NEXT_PUBLIC_POSTHOG_HOST}
    />
  );
}
```

## Contract

- Storage key: `nova:consent:v1`
- Categories: `necessary`, `analytics`, `marketing`, `preferences`
- Defaults: non-essential categories denied until the user chooses
- First-visit banner: `Accept All Cookies` and `Cookie Settings`; no upfront reject-all button by default
- Preferences center: users can allow all, reject all, or confirm granular category choices
- Events: `NovaConsentReady`, `NovaConsentChanged`, `NovaConsentOpenPreferences`
- Global state: `window.NovaConsent`

`PostHogConsentBridge` initializes PostHog only after analytics consent is granted.

## Copy and links

The defaults are suitable for low-risk Nova-owned projects. Override `bannerCopy`, `preferencesCopy`, and `policyLinks` when a project needs approved legal copy or custom policy routes.

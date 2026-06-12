# @nova-group/consent

Reusable Nova consent components for low-risk Nova-owned projects.

## Install

```bash
npm install github:paulraptis/nova-consent#v0.1.0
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
- Events: `NovaConsentReady`, `NovaConsentChanged`, `NovaConsentOpenPreferences`
- Global state: `window.NovaConsent`

`PostHogConsentBridge` initializes PostHog only after analytics consent is granted.

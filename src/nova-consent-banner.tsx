"use client";

import { useEffect, useState, type CSSProperties } from "react";
import {
  createNovaConsent,
  defaultNovaConsentCategories,
  NOVA_CONSENT_OPEN_PREFERENCES_EVENT,
  NOVA_CONSENT_READY_EVENT,
  NOVA_CONSENT_STORAGE_KEY,
  publishNovaConsent,
  readStoredNovaConsent,
  type NovaConsentCategories,
  type NovaStoredConsent,
  writeStoredNovaConsent
} from "./consent";

export type NovaConsentClassNames = Partial<Record<"preferencesButton" | "panel" | "layout" | "copy" | "policyLinks" | "policyLink" | "toggleGrid" | "toggle" | "actions" | "primaryButton" | "secondaryButton", string>>;

export type NovaConsentPolicyLink = {
  label: string;
  href: string;
};

export type NovaConsentBannerProps = {
  brandName?: string;
  privacyCopy?: string;
  bannerCopy?: string;
  preferencesCopy?: string;
  policyLinks?: NovaConsentPolicyLink[];
  storageKey?: string;
  showPreferencesButton?: boolean;
  preferencesButtonLabel?: string;
  settingsButtonLabel?: string;
  showRejectAllOnBanner?: boolean;
  title?: string;
  acceptAllLabel?: string;
  rejectAllLabel?: string;
  saveLabel?: string;
  classNames?: NovaConsentClassNames;
};

export function NovaConsentBanner({
  brandName = "Nova",
  privacyCopy,
  bannerCopy,
  preferencesCopy,
  policyLinks = defaultPolicyLinks,
  storageKey = NOVA_CONSENT_STORAGE_KEY,
  showPreferencesButton = true,
  preferencesButtonLabel = "Cookie preferences",
  settingsButtonLabel = "Cookie Settings",
  showRejectAllOnBanner = false,
  title = "Privacy Preference Centre",
  acceptAllLabel = "Accept All Cookies",
  rejectAllLabel = "Reject All",
  saveLabel = "Confirm My Choices",
  classNames = {}
}: NovaConsentBannerProps) {
  const [consent, setConsent] = useState<NovaStoredConsent | null>(null);
  const [draft, setDraft] = useState<NovaConsentCategories>(defaultNovaConsentCategories);
  const [openView, setOpenView] = useState<"banner" | "preferences" | null>(null);

  useEffect(() => {
    const stored = readStoredNovaConsent(storageKey);
    if (stored) {
      publishNovaConsent(stored, NOVA_CONSENT_READY_EVENT);
      queueMicrotask(() => {
        setConsent(stored);
        setDraft(stored.categories);
      });
    } else {
      const initial = createNovaConsent(defaultNovaConsentCategories);
      publishNovaConsent(initial, NOVA_CONSENT_READY_EVENT);
      queueMicrotask(() => setOpenView("banner"));
    }

    function openPreferences() {
      const latest = readStoredNovaConsent(storageKey);
      setDraft(latest?.categories ?? defaultNovaConsentCategories);
      setOpenView("preferences");
    }

    window.addEventListener(NOVA_CONSENT_OPEN_PREFERENCES_EVENT, openPreferences);
    return () => window.removeEventListener(NOVA_CONSENT_OPEN_PREFERENCES_EVENT, openPreferences);
  }, [storageKey]);

  function save(categories: NovaConsentCategories) {
    const next = createNovaConsent(categories);
    try {
      writeStoredNovaConsent(next, storageKey);
    } catch {
      // Consent still applies for the current page view if storage is unavailable.
    }
    setConsent(next);
    setDraft(next.categories);
    setOpenView(null);
    publishNovaConsent(next, "NovaConsentChanged");
  }

  const hasStoredChoice = Boolean(consent);
  const bannerMessage = bannerCopy ?? defaultBannerCopy;
  const preferencesMessage = preferencesCopy ?? privacyCopy ?? defaultPreferencesCopy(brandName);

  return (
    <>
      {showPreferencesButton && hasStoredChoice ? (
        <button type="button" onClick={() => setOpenView("preferences")} className={classNames.preferencesButton} style={classNames.preferencesButton ? undefined : styles.preferencesButton}>
          {preferencesButtonLabel}
        </button>
      ) : null}

      {openView === "banner" ? (
        <div className={classNames.panel} style={classNames.panel ? undefined : styles.bannerPanel} role="dialog" aria-modal="false" aria-label="Cookie consent">
          <div className={classNames.layout} style={classNames.layout ? undefined : styles.bannerLayout}>
            <p className={classNames.copy} style={classNames.copy ? undefined : styles.bannerCopy}>
              {bannerMessage}
              {policyLinks.length > 0 ? <PolicyLinks links={policyLinks} classNames={classNames} /> : null}
            </p>
            <div className={classNames.actions} style={classNames.actions ? undefined : styles.bannerActions}>
              <button type="button" onClick={() => save({ necessary: true, analytics: true, marketing: true, preferences: true })} className={classNames.primaryButton} style={classNames.primaryButton ? undefined : styles.primaryButton}>
                {acceptAllLabel}
              </button>
              {showRejectAllOnBanner ? (
                <button type="button" onClick={() => save(defaultNovaConsentCategories)} className={classNames.secondaryButton} style={classNames.secondaryButton ? undefined : styles.secondaryButton}>
                  {rejectAllLabel}
                </button>
              ) : null}
              <button type="button" onClick={() => setOpenView("preferences")} className={classNames.secondaryButton} style={classNames.secondaryButton ? undefined : styles.secondaryButton}>
                {settingsButtonLabel}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {openView === "preferences" ? (
        <div className={classNames.panel} style={classNames.panel ? undefined : styles.panel} role="dialog" aria-modal="false" aria-label={title}>
          <div className={classNames.layout} style={classNames.layout ? undefined : styles.layout}>
            <div>
              <p style={styles.title}>{title}</p>
              <p className={classNames.copy} style={classNames.copy ? undefined : styles.copy}>{preferencesMessage}</p>
              <button type="button" onClick={() => save({ necessary: true, analytics: true, marketing: true, preferences: true })} className={classNames.primaryButton} style={classNames.primaryButton ? undefined : styles.fullWidthPrimaryButton}>
                Allow All
              </button>
              <div className={classNames.toggleGrid} style={classNames.toggleGrid ? undefined : styles.toggleGrid}>
                <ConsentToggle label="Analytics" checked={draft.analytics} className={classNames.toggle} onChange={(analytics) => setDraft({ ...draft, analytics })} />
                <ConsentToggle label="Marketing" checked={draft.marketing} className={classNames.toggle} onChange={(marketing) => setDraft({ ...draft, marketing })} />
                <ConsentToggle label="Preferences" checked={draft.preferences} className={classNames.toggle} onChange={(preferences) => setDraft({ ...draft, preferences })} />
                <label className={classNames.toggle} style={classNames.toggle ? undefined : styles.toggle}>
                  <span>Necessary</span>
                  <span style={styles.alwaysOn}>Always on</span>
                </label>
              </div>
            </div>
            <div className={classNames.actions} style={classNames.actions ? undefined : styles.actions}>
              <button type="button" onClick={() => save(defaultNovaConsentCategories)} className={classNames.secondaryButton} style={classNames.secondaryButton ? undefined : styles.secondaryButton}>
                {rejectAllLabel}
              </button>
              <button type="button" onClick={() => save({ ...draft, necessary: true })} className={classNames.primaryButton} style={classNames.primaryButton ? undefined : styles.primaryButton}>
                {saveLabel}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function PolicyLinks({ links, classNames }: { links: NovaConsentPolicyLink[]; classNames: NovaConsentClassNames }) {
  return (
    <span className={classNames.policyLinks} style={classNames.policyLinks ? undefined : styles.policyLinks}>
      {links.map((link, index) => (
        <span key={link.href}>
          {index > 0 ? <span style={styles.policySeparator}>|</span> : null}
          <a className={classNames.policyLink} style={classNames.policyLink ? undefined : styles.policyLink} href={link.href}>
            {link.label}
          </a>
        </span>
      ))}
    </span>
  );
}

function ConsentToggle({ label, checked, className, onChange }: { label: string; checked: boolean; className?: string; onChange: (checked: boolean) => void }) {
  return (
    <label className={className} style={className ? undefined : styles.toggle}>
      <span>{label}</span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} style={styles.checkbox} />
    </label>
  );
}

const defaultBannerCopy = "We use cookies to make our website work properly, to personalise content and advertisements, to provide social media features, and to analyse our traffic. We also share information about your use of our website with our social media, advertising, and analytics partners.";

const defaultPolicyLinks: NovaConsentPolicyLink[] = [
  { label: "Cookie policy", href: "/legal/cookies" },
  { label: "Privacy policy", href: "/legal/privacy" }
];

function defaultPreferencesCopy(brandName: string) {
  return `When you visit any website, it may store or retrieve information on your browser, mostly in the form of cookies. This information might be about you, your preferences or your device and is mostly used to make ${brandName} work as you expect it to. Because we respect your right to privacy, you can choose not to allow some types of cookies. Blocking some types of cookies may impact your experience of the site and the services we are able to offer.`;
}

const styles = {
  preferencesButton: {
    position: "fixed",
    bottom: 12,
    left: 12,
    zIndex: 50,
    borderRadius: 6,
    border: "1px solid #d8dee8",
    background: "#ffffff",
    color: "#334155",
    padding: "8px 12px",
    fontSize: 12,
    fontWeight: 700,
    boxShadow: "0 1px 6px rgba(15, 23, 42, 0.12)",
    cursor: "pointer"
  },
  panel: {
    position: "fixed",
    left: 12,
    right: 12,
    bottom: 12,
    zIndex: 50,
    maxWidth: 760,
    margin: "0 auto",
    borderRadius: 8,
    border: "1px solid #d8dee8",
    background: "#ffffff",
    padding: 16,
    boxShadow: "0 20px 55px rgba(15, 23, 42, 0.22)",
    color: "#0f172a"
  },
  bannerPanel: {
    position: "fixed",
    left: 16,
    right: 16,
    bottom: 16,
    zIndex: 50,
    maxWidth: 1600,
    margin: "0 auto",
    borderRadius: 8,
    border: "1px solid #d8dee8",
    background: "#ffffff",
    padding: 20,
    boxShadow: "0 20px 55px rgba(15, 23, 42, 0.24)",
    color: "#12336d"
  },
  layout: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: 16
  },
  bannerLayout: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
    alignItems: "center",
    gap: 28
  },
  title: {
    margin: 0,
    fontSize: 14,
    fontWeight: 800,
    color: "#0f172a"
  },
  copy: {
    margin: "8px 0 0",
    fontSize: 14,
    lineHeight: 1.55,
    color: "#475569"
  },
  bannerCopy: {
    margin: 0,
    fontSize: 15,
    lineHeight: 1.55,
    color: "#15376f",
    fontWeight: 600
  },
  policyLinks: {
    display: "inline-flex",
    gap: 8,
    marginLeft: 8
  },
  policySeparator: {
    color: "#1f6fe5",
    marginRight: 8
  },
  policyLink: {
    color: "#2878f0",
    fontWeight: 800,
    textDecoration: "none"
  },
  toggleGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: 10,
    marginTop: 14
  },
  toggle: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    borderRadius: 6,
    border: "1px solid #e2e8f0",
    padding: "9px 10px",
    fontSize: 14,
    fontWeight: 600,
    color: "#1e293b"
  },
  checkbox: {
    width: 16,
    height: 16,
    accentColor: "#1d4ed8"
  },
  alwaysOn: {
    fontSize: 11,
    fontWeight: 800,
    color: "#64748b",
    textTransform: "uppercase"
  },
  actions: {
    display: "grid",
    gridTemplateColumns: "1fr",
    gap: 8
  },
  bannerActions: {
    display: "grid",
    gridTemplateColumns: "1fr",
    gap: 12
  },
  primaryButton: {
    borderRadius: 6,
    border: "2px solid #2878f0",
    background: "#2878f0",
    color: "#ffffff",
    padding: "12px 18px",
    fontSize: 15,
    fontWeight: 800,
    cursor: "pointer"
  },
  fullWidthPrimaryButton: {
    width: "100%",
    marginTop: 18,
    borderRadius: 6,
    border: "2px solid #2878f0",
    background: "#2878f0",
    color: "#ffffff",
    padding: "12px 18px",
    fontSize: 15,
    fontWeight: 800,
    cursor: "pointer"
  },
  secondaryButton: {
    borderRadius: 6,
    border: "2px solid #2878f0",
    background: "#ffffff",
    color: "#2878f0",
    padding: "12px 18px",
    fontSize: 15,
    fontWeight: 800,
    cursor: "pointer"
  }
} satisfies Record<string, CSSProperties>;

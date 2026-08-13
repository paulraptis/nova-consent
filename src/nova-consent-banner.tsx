"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import {
  createNovaConsent,
  createNovaConsentForRegion,
  defaultNovaConsentCategories,
  getDefaultNovaConsentRegionPolicy,
  grantedNovaConsentCategories,
  NOVA_CONSENT_OPEN_PREFERENCES_EVENT,
  NOVA_CONSENT_READY_EVENT,
  NOVA_CONSENT_STORAGE_KEY,
  publishNovaConsent,
  readStoredNovaConsent,
  resolveNovaConsentRegion,
  type NovaConsentCategories,
  type NovaConsentCategoryName,
  type NovaConsentCmpMode,
  type NovaConsentRegion,
  type NovaConsentRegionPolicy,
  type NovaStoredConsent,
  writeStoredNovaConsent
} from "./consent";

export type NovaConsentClassNames = Partial<Record<
  | "preferencesButton"
  | "bannerPanel"
  | "bannerLayout"
  | "bannerCopy"
  | "bannerTitle"
  | "bannerActions"
  | "detailsButton"
  | "primaryButton"
  | "secondaryButton"
  | "modal"
  | "modalHeader"
  | "tabs"
  | "tab"
  | "tabPanel"
  | "categoryList"
  | "categoryRow"
  | "categoryText"
  | "categoryBadge"
  | "toggle"
  | "actions"
  | "declarationList"
  | "declarationItem"
  | "policyLinks"
  | "policyLink",
string>>;

export type NovaConsentPolicyLink = {
  label: string;
  href: string;
};

export type NovaCookieDeclarationCategory = NovaConsentCategoryName | "unclassified";

export type NovaCookieDeclaration = {
  category: NovaCookieDeclarationCategory;
  name: string;
  vendor: string;
  purpose: string;
  duration: string;
  domain?: string;
  type?: string;
};

export type NovaConsentLocale = "en" | "pl";

export type NovaConsentBannerProps = {
  brandName?: string;
  cmpMode?: NovaConsentCmpMode;
  countryCode?: string | null;
  regionPolicy?: NovaConsentRegionPolicy;
  nonRegulatedCategories?: Partial<NovaConsentCategories>;
  privacyCopy?: string;
  bannerCopy?: string;
  preferencesCopy?: string;
  aboutCopy?: string;
  policyLinks?: NovaConsentPolicyLink[];
  cookieDeclarations?: NovaCookieDeclaration[];
  cookieDeclarationLastUpdated?: string;
  storageKey?: string;
  showPreferencesButton?: boolean;
  showDetailsButton?: boolean;
  showCategoryCounts?: boolean;
  showInlineDeclarations?: boolean;
  initiallyExpandedCategories?: NovaCookieDeclarationCategory[];
  preferencesButtonLabel?: string;
  settingsButtonLabel?: string;
  showDetailsLabel?: string;
  title?: string;
  acceptAllLabel?: string;
  rejectAllLabel?: string;
  saveLabel?: string;
  locale?: NovaConsentLocale;
  showCookieDeclarations?: boolean;
  suppressInitialBanner?: boolean;
  classNames?: NovaConsentClassNames;
};

type OpenView = "banner" | "settings" | null;
type SettingsTab = "consent" | "details" | "about";

export function NovaConsentBanner({
  brandName = "Nova",
  cmpMode = "nova",
  countryCode,
  regionPolicy,
  nonRegulatedCategories,
  privacyCopy,
  bannerCopy,
  preferencesCopy,
  aboutCopy,
  policyLinks = defaultPolicyLinks,
  cookieDeclarations = [],
  cookieDeclarationLastUpdated,
  storageKey = NOVA_CONSENT_STORAGE_KEY,
  showPreferencesButton = true,
  showDetailsButton = true,
  showCategoryCounts = true,
  showInlineDeclarations = true,
  initiallyExpandedCategories = ["necessary", "preferences", "analytics", "marketing", "unclassified"],
  preferencesButtonLabel,
  settingsButtonLabel,
  showDetailsLabel,
  title,
  acceptAllLabel,
  rejectAllLabel,
  saveLabel,
  locale = "en",
  showCookieDeclarations = true,
  suppressInitialBanner = false,
  classNames = {}
}: NovaConsentBannerProps) {
  const resolvedRegionPolicy = regionPolicy ?? getDefaultNovaConsentRegionPolicy(cmpMode);
  const [consent, setConsent] = useState<NovaStoredConsent | null>(null);
  const [draft, setDraft] = useState<NovaConsentCategories>(grantedNovaConsentCategories);
  const [openView, setOpenView] = useState<OpenView>(null);
  const [activeTab, setActiveTab] = useState<SettingsTab>("details");
  const [region, setRegion] = useState<NovaConsentRegion>(() => resolveNovaConsentRegion(countryCode, { regionPolicy: resolvedRegionPolicy }));
  const declarationCounts = useMemo(() => countDeclarations(cookieDeclarations), [cookieDeclarations]);

  useEffect(() => {
    const stored = readStoredNovaConsent(storageKey);

    if (stored) {
      publishNovaConsent(stored, NOVA_CONSENT_READY_EVENT);
      queueMicrotask(() => {
        setConsent(stored);
        setDraft(stored.categories);
        setRegion(stored.region);
      });
    } else {
      const initial = createNovaConsentForRegion(countryCode, {
        regionPolicy: resolvedRegionPolicy,
        nonRegulatedCategories
      });
      publishNovaConsent(initial, NOVA_CONSENT_READY_EVENT);
      queueMicrotask(() => {
        setRegion(initial.region);
        if (initial.region.classification === "non_regulated") {
          try {
            writeStoredNovaConsent(initial, storageKey);
          } catch {
            // Runtime consent still applies for this page view if storage is unavailable.
          }
          setConsent(initial);
          setDraft(initial.categories);
          setOpenView(null);
        } else if (suppressInitialBanner) {
          setConsent(initial);
          setDraft(initial.categories);
          setOpenView(null);
        } else {
          setDraft(grantedNovaConsentCategories);
          setOpenView("banner");
        }
      });
    }

    function openPreferences() {
      const latest = readStoredNovaConsent(storageKey);
      setDraft(latest?.categories ?? window.NovaConsent?.categories ?? grantedNovaConsentCategories);
      setActiveTab("details");
      setOpenView("settings");
    }

    window.addEventListener(NOVA_CONSENT_OPEN_PREFERENCES_EVENT, openPreferences);
    return () => window.removeEventListener(NOVA_CONSENT_OPEN_PREFERENCES_EVENT, openPreferences);
  }, [countryCode, nonRegulatedCategories, resolvedRegionPolicy, storageKey, suppressInitialBanner]);

  function save(categories: NovaConsentCategories) {
    const next = createNovaConsent(categories, {
      basis: "user_choice",
      region: window.NovaConsent?.region ?? region
    });

    try {
      writeStoredNovaConsent(next, storageKey);
    } catch {
      // Consent still applies for the current page view if storage is unavailable.
    }

    setConsent(next);
    setDraft(next.categories);
    setRegion(next.region);
    setOpenView(null);
    publishNovaConsent(next, "NovaConsentChanged");
  }

  function openSettings(tab: SettingsTab) {
    const latest = readStoredNovaConsent(storageKey);
    setDraft(latest?.categories ?? (consent ? consent.categories : grantedNovaConsentCategories));
    setActiveTab(tab);
    setOpenView("settings");
  }

  const hasStoredChoice = Boolean(consent);
  const copy = localizedCopy[locale];
  const resolvedPreferencesButtonLabel = preferencesButtonLabel ?? copy.defaults.preferencesButtonLabel;
  const resolvedSettingsButtonLabel = settingsButtonLabel ?? copy.defaults.settingsButtonLabel;
  const resolvedShowDetailsLabel = showDetailsLabel ?? copy.defaults.showDetailsLabel;
  const resolvedTitle = title ?? copy.defaults.title;
  const resolvedAcceptAllLabel = acceptAllLabel ?? copy.defaults.acceptAllLabel;
  const resolvedRejectAllLabel = rejectAllLabel ?? copy.defaults.rejectAllLabel;
  const resolvedSaveLabel = saveLabel ?? copy.defaults.saveLabel;
  const bannerMessage = bannerCopy ?? copy.defaults.bannerCopy;
  const preferencesMessage = preferencesCopy ?? privacyCopy ?? copy.defaults.preferencesCopy(brandName);
  const aboutMessage = aboutCopy ?? copy.defaults.aboutCopy(brandName, region);

  return (
    <>
      {showPreferencesButton && hasStoredChoice ? (
        <button type="button" onClick={() => openSettings("details")} className={classNames.preferencesButton} style={classNames.preferencesButton ? undefined : styles.preferencesButton}>
          {resolvedPreferencesButtonLabel}
        </button>
      ) : null}

      {openView === "banner" ? (
        <div className={classNames.bannerPanel} style={classNames.bannerPanel ? undefined : styles.bannerPanel} role="dialog" aria-modal="false" aria-label={copy.bannerAriaLabel}>
          <div className={classNames.bannerLayout} style={classNames.bannerLayout ? undefined : styles.bannerLayout}>
            <div>
              <h2 className={classNames.bannerTitle} style={classNames.bannerTitle ? undefined : styles.bannerTitle}>{resolvedTitle}</h2>
              <p className={classNames.bannerCopy} style={classNames.bannerCopy ? undefined : styles.bannerCopy}>
                {bannerMessage} {copy.managePreferencesPrefix}{" "}
                <button type="button" onClick={() => openSettings("details")} style={styles.inlineButton}>
                  {resolvedSettingsButtonLabel}
                </button>{copy.managePreferencesSuffix}
              </p>
              {showDetailsButton ? (
                <button type="button" onClick={() => openSettings("details")} className={classNames.detailsButton} style={classNames.detailsButton ? undefined : styles.detailsButton}>
                  {resolvedShowDetailsLabel}
                  <span style={styles.detailsArrow}>›</span>
                </button>
              ) : null}
            </div>
            <div className={classNames.bannerActions} style={classNames.bannerActions ? undefined : styles.bannerActions}>
              <button type="button" onClick={() => save(grantedNovaConsentCategories)} className={classNames.primaryButton} style={classNames.primaryButton ? undefined : styles.primaryButton}>
                {resolvedAcceptAllLabel}
              </button>
              <button type="button" onClick={() => openSettings("details")} className={classNames.secondaryButton} style={classNames.secondaryButton ? undefined : styles.secondaryButton}>
                {resolvedSettingsButtonLabel}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {openView === "settings" ? (
        <div className={classNames.modal} style={classNames.modal ? undefined : styles.modal} role="dialog" aria-modal="true" aria-label={copy.settingsAriaLabel}>
          <div className={classNames.modalHeader} style={classNames.modalHeader ? undefined : styles.modalHeader}>
            <Tabs activeTab={activeTab} classNames={classNames} copy={copy} onChange={setActiveTab} />
          </div>

          <div className={classNames.tabPanel} style={classNames.tabPanel ? undefined : styles.tabPanel}>
            {activeTab === "consent" ? (
              <section>
                <h2 style={styles.modalTitle}>{resolvedTitle}</h2>
                <p style={styles.copy}>{preferencesMessage}</p>
                <div style={styles.consentSummary}>
                  <span>{copy.regionBasisLabel}</span>
                  <strong>{copy.regionClassifications[region.classification]}</strong>
                </div>
              </section>
            ) : null}

            {activeTab === "details" ? (
              <section>
                <CategoryRows
                  declarations={cookieDeclarations}
                  declarationCounts={declarationCounts}
                  draft={draft}
                  classNames={classNames}
                  copy={copy}
                  showCookieDeclarations={showCookieDeclarations}
                  showCategoryCounts={showCategoryCounts}
                  showInlineDeclarations={showInlineDeclarations}
                  initiallyExpandedCategories={initiallyExpandedCategories}
                  onDraftChange={setDraft}
                />
                {showCookieDeclarations ? (
                  <CookieDeclarationList declarations={cookieDeclarations} lastUpdated={cookieDeclarationLastUpdated} classNames={classNames} copy={copy} />
                ) : null}
              </section>
            ) : null}

            {activeTab === "about" ? (
              <section>
                <h2 style={styles.modalTitle}>{copy.aboutTitle}</h2>
                <p style={styles.copy}>{aboutMessage}</p>
                {policyLinks.length > 0 ? <PolicyLinks links={policyLinks} classNames={classNames} /> : null}
                {cookieDeclarationLastUpdated && showCookieDeclarations ? <p style={styles.lastUpdated}>{copy.declarationLastUpdated(cookieDeclarationLastUpdated)}</p> : null}
              </section>
            ) : null}
          </div>

          <div className={classNames.actions} style={classNames.actions ? undefined : styles.actions}>
            <button type="button" onClick={() => save(defaultNovaConsentCategories)} className={classNames.secondaryButton} style={classNames.secondaryButton ? undefined : styles.actionButton}>
              {resolvedRejectAllLabel}
            </button>
            <button type="button" onClick={() => save({ ...draft, necessary: true })} className={classNames.primaryButton} style={classNames.primaryButton ? undefined : styles.actionButtonPrimary}>
              {resolvedSaveLabel}
            </button>
            <button type="button" onClick={() => save(grantedNovaConsentCategories)} className={classNames.primaryButton} style={classNames.primaryButton ? undefined : styles.actionButtonPrimary}>
              {resolvedAcceptAllLabel}
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}

function Tabs({ activeTab, classNames, copy, onChange }: { activeTab: SettingsTab; classNames: NovaConsentClassNames; copy: NovaConsentLocalizedCopy; onChange: (tab: SettingsTab) => void }) {
  const tabs: Array<{ id: SettingsTab; label: string }> = [
    { id: "consent", label: copy.tabs.consent },
    { id: "details", label: copy.tabs.details },
    { id: "about", label: copy.tabs.about }
  ];

  return (
    <div className={classNames.tabs} style={classNames.tabs ? undefined : styles.tabs} role="tablist" aria-label={copy.tabsAriaLabel}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={activeTab === tab.id}
          onClick={() => onChange(tab.id)}
          className={classNames.tab}
          style={classNames.tab ? undefined : {
            ...styles.tab,
            ...(activeTab === tab.id ? styles.tabActive : {})
          }}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

function CategoryRows({
  declarations,
  declarationCounts,
  draft,
  classNames,
  copy,
  showCookieDeclarations,
  showCategoryCounts,
  showInlineDeclarations,
  initiallyExpandedCategories,
  onDraftChange
}: {
  declarations: NovaCookieDeclaration[];
  declarationCounts: Record<NovaCookieDeclarationCategory, number>;
  draft: NovaConsentCategories;
  classNames: NovaConsentClassNames;
  copy: NovaConsentLocalizedCopy;
  showCookieDeclarations: boolean;
  showCategoryCounts: boolean;
  showInlineDeclarations: boolean;
  initiallyExpandedCategories: NovaCookieDeclarationCategory[];
  onDraftChange: (draft: NovaConsentCategories) => void;
}) {
  const [expandedCategories, setExpandedCategories] = useState<Set<NovaCookieDeclarationCategory>>(
    () => new Set(initiallyExpandedCategories)
  );

  function toggleCategory(category: NovaCookieDeclarationCategory) {
    setExpandedCategories((current) => {
      const next = new Set(current);
      if (next.has(category)) next.delete(category);
      else next.add(category);
      return next;
    });
  }

  return (
    <div className={classNames.categoryList} style={classNames.categoryList ? undefined : styles.categoryList}>
      {copy.categories.map((definition) => {
        const categoryDeclarations = declarations.filter((declaration) => declaration.category === definition.id);
        const checked = definition.id === "necessary" ? true : draft[definition.id];
        const expanded = expandedCategories.has(definition.id);

        return (
          <div key={definition.id} className={classNames.categoryRow} style={classNames.categoryRow ? undefined : styles.categoryRow}>
            <div style={styles.rowTop}>
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={`nova-cookie-category-${definition.id}`}
                onClick={() => toggleCategory(definition.id)}
                className={classNames.categoryText}
                style={classNames.categoryText ? undefined : styles.categoryText}
              >
                <span aria-hidden="true" style={{ ...styles.chevron, transform: expanded ? "rotate(90deg)" : "rotate(0deg)" }}>›</span>
                <h3 style={styles.categoryTitle}>
                  {definition.label}
                  {showCookieDeclarations && showCategoryCounts ? <span className={classNames.categoryBadge} style={classNames.categoryBadge ? undefined : styles.categoryBadge}>{declarationCounts[definition.id] ?? 0}</span> : null}
                </h3>
              </button>
              <Switch
                checked={checked}
                disabled={definition.id === "necessary"}
                label={definition.label}
                className={classNames.toggle}
                onChange={(nextChecked) => {
                  if (definition.id === "necessary") return;
                  onDraftChange({
                    ...draft,
                    [definition.id]: nextChecked
                  });
                }}
              />
            </div>
            {expanded ? (
              <div id={`nova-cookie-category-${definition.id}`}>
                <p style={styles.categoryCopy}>{definition.copy}</p>
                {showCookieDeclarations && showInlineDeclarations && categoryDeclarations.length > 0 ? (
                  <div style={styles.inlineDeclarations}>
                    {categoryDeclarations.map((declaration) => (
                      <span key={`${declaration.vendor}:${declaration.name}`} style={styles.inlineDeclaration}>
                        {declaration.vendor}: {declaration.name}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function Switch({ checked, disabled, label, className, onChange }: { checked: boolean; disabled?: boolean; label: string; className?: string; onChange: (checked: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={`${label} cookies`}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={className}
      style={className ? undefined : {
        ...styles.switch,
        ...(checked ? styles.switchOn : styles.switchOff),
        ...(disabled ? styles.switchDisabled : {})
      }}
    >
      <span style={{
        ...styles.switchKnob,
        transform: checked ? "translateX(32px)" : "translateX(0)"
      }} />
    </button>
  );
}

function CookieDeclarationList({ declarations, lastUpdated, classNames, copy }: { declarations: NovaCookieDeclaration[]; lastUpdated?: string; classNames: NovaConsentClassNames; copy: NovaConsentLocalizedCopy }) {
  if (declarations.length === 0) {
    return (
      <div className={classNames.declarationList} style={classNames.declarationList ? undefined : styles.declarationList}>
        <p style={styles.copy}>{copy.noDeclarations}</p>
        {lastUpdated ? <p style={styles.lastUpdated}>{copy.declarationLastUpdated(lastUpdated)}</p> : null}
      </div>
    );
  }

  return (
    <div className={classNames.declarationList} style={classNames.declarationList ? undefined : styles.declarationList}>
      {declarations.map((declaration) => (
        <article key={`${declaration.category}:${declaration.vendor}:${declaration.name}`} className={classNames.declarationItem} style={classNames.declarationItem ? undefined : styles.declarationItem}>
          <strong>{declaration.name}</strong>
          <span>{declaration.vendor}</span>
          <p>{declaration.purpose}</p>
          <small>{copy.declarationCategories[declaration.category]} · {declaration.duration}{declaration.domain ? ` · ${declaration.domain}` : ""}{declaration.type ? ` · ${declaration.type}` : ""}</small>
        </article>
      ))}
      {lastUpdated ? <p style={styles.lastUpdated}>{copy.declarationLastUpdated(lastUpdated)}</p> : null}
    </div>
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

function countDeclarations(declarations: NovaCookieDeclaration[]) {
  return declarations.reduce<Record<NovaCookieDeclarationCategory, number>>((counts, declaration) => {
    counts[declaration.category] = (counts[declaration.category] ?? 0) + 1;
    return counts;
  }, {
    necessary: 0,
    preferences: 0,
    analytics: 0,
    marketing: 0,
    unclassified: 0
  });
}

const defaultPolicyLinks: NovaConsentPolicyLink[] = [
  { label: "Cookie policy", href: "/legal/cookies" },
  { label: "Privacy policy", href: "/legal/privacy" }
];

type NovaConsentLocalizedCopy = {
  bannerAriaLabel: string;
  settingsAriaLabel: string;
  tabsAriaLabel: string;
  managePreferencesPrefix: string;
  managePreferencesSuffix: string;
  defaults: {
    preferencesButtonLabel: string;
    settingsButtonLabel: string;
    showDetailsLabel: string;
    title: string;
    acceptAllLabel: string;
    rejectAllLabel: string;
    saveLabel: string;
    bannerCopy: string;
    preferencesCopy: (brandName: string) => string;
    aboutCopy: (brandName: string, region: NovaConsentRegion) => string;
  };
  tabs: Record<SettingsTab, string>;
  regionBasisLabel: string;
  regionClassifications: Record<NovaConsentRegion["classification"], string>;
  aboutTitle: string;
  noDeclarations: string;
  declarationLastUpdated: (date: string) => string;
  declarationCategories: Record<NovaCookieDeclarationCategory, string>;
  categories: Array<{
    id: NovaConsentCategoryName;
    label: string;
    copy: string;
  }>;
};

const englishCategories: NovaConsentLocalizedCopy["categories"] = [
  {
    id: "necessary",
    label: "Necessary",
    copy: "Necessary cookies help make a website usable by enabling basic functions like page navigation and access to secure areas of the website. The website cannot function properly without these cookies."
  },
  {
    id: "preferences",
    label: "Preferences",
    copy: "Preference cookies enable a website to remember information that changes the way the website behaves or looks, like your preferred language or the region that you are in."
  },
  {
    id: "analytics",
    label: "Analytics",
    copy: "Analytics cookies help website owners understand how visitors interact with websites by collecting and reporting information."
  },
  {
    id: "marketing",
    label: "Marketing",
    copy: "Marketing cookies are used to track visitors across websites. The intention is to display ads that are relevant and engaging for the individual user."
  }
];

const polishCategories: NovaConsentLocalizedCopy["categories"] = [
  {
    id: "necessary",
    label: "Niezbędne",
    copy: "Zapewniają podstawowe działanie serwisu, w tym nawigację, bezpieczne logowanie i obsługę płatności. Bez nich strona nie może działać prawidłowo."
  },
  {
    id: "preferences",
    label: "Preferencje",
    copy: "Pozwalają zapamiętać wybrane ustawienia, takie jak język lub sposób wyświetlania serwisu."
  },
  {
    id: "analytics",
    label: "Analityczne",
    copy: "Pomagają nam zrozumieć, w jaki sposób odwiedzający korzystają z serwisu, abyśmy mogli poprawiać jego działanie."
  },
  {
    id: "marketing",
    label: "Marketingowe",
    copy: "Służą do pomiaru skuteczności reklam i lepszego dopasowania komunikacji marketingowej."
  }
];

const localizedCopy: Record<NovaConsentLocale, NovaConsentLocalizedCopy> = {
  en: {
    bannerAriaLabel: "Cookie consent",
    settingsAriaLabel: "Cookie settings",
    tabsAriaLabel: "Cookie settings sections",
    managePreferencesPrefix: "You can manage your preferences in",
    managePreferencesSuffix: ".",
    defaults: {
      preferencesButtonLabel: "Cookie preferences",
      settingsButtonLabel: "Cookie settings",
      showDetailsLabel: "Show details",
      title: "This website uses cookies",
      acceptAllLabel: "Allow all",
      rejectAllLabel: "Deny",
      saveLabel: "Allow selection",
      bannerCopy: "We use cookies to enhance your experience on our website, analyze site traffic, and personalize content and ads. By clicking \"Allow all\", you consent to our use of cookies.",
      preferencesCopy: (brandName) => `We use necessary cookies to operate ${brandName}. Optional analytics, marketing, and preference cookies can be changed at any time.`,
      aboutCopy: (brandName, region) => {
        const regionCopy = region.countryCode ? `${region.countryCode} (${region.classification.replace("_", " ")})` : region.classification.replace("_", " ");
        return `${brandName} uses Nova Cookies to store your consent choices and control optional vendors by category. Your current region classification is ${regionCopy}.`;
      }
    },
    tabs: { consent: "Consent", details: "Details", about: "About" },
    regionBasisLabel: "Current region basis",
    regionClassifications: { regulated: "regulated", non_regulated: "non regulated", unknown: "unknown" },
    aboutTitle: "About cookies",
    noDeclarations: "No non-essential cookie or vendor declaration has been provided for this site yet.",
    declarationLastUpdated: (date) => `Cookie declaration last updated on ${date}.`,
    declarationCategories: {
      necessary: "necessary",
      preferences: "preferences",
      analytics: "analytics",
      marketing: "marketing",
      unclassified: "unclassified"
    },
    categories: englishCategories
  },
  pl: {
    bannerAriaLabel: "Zgoda na pliki cookies",
    settingsAriaLabel: "Ustawienia plików cookies",
    tabsAriaLabel: "Sekcje ustawień plików cookies",
    managePreferencesPrefix: "Swoim wyborem możesz zarządzać w sekcji",
    managePreferencesSuffix: ".",
    defaults: {
      preferencesButtonLabel: "Ustawienia cookies",
      settingsButtonLabel: "Ustawienia cookies",
      showDetailsLabel: "Pokaż szczegóły",
      title: "Ta strona używa plików cookies",
      acceptAllLabel: "Akceptuję wszystkie",
      rejectAllLabel: "Odrzuć opcjonalne",
      saveLabel: "Zapisz mój wybór",
      bannerCopy: "Używamy plików cookies, aby zapewnić prawidłowe działanie serwisu oraz, za Twoją zgodą, analizować ruch i mierzyć skuteczność reklam.",
      preferencesCopy: (brandName) => `Niezbędne pliki cookies umożliwiają działanie ${brandName}. Zgodę na pliki analityczne, marketingowe i preferencji możesz zmienić w każdej chwili.`,
      aboutCopy: (brandName) => `${brandName} zapisuje Twój wybór i uruchamia opcjonalne usługi wyłącznie zgodnie z udzieloną zgodą.`
    },
    tabs: { consent: "Zgoda", details: "Szczegóły", about: "Informacje" },
    regionBasisLabel: "Zasady zgody dla Twojego regionu",
    regionClassifications: { regulated: "region regulowany", non_regulated: "region nieregulowany", unknown: "region nierozpoznany" },
    aboutTitle: "Informacje o plikach cookies",
    noDeclarations: "Nie zadeklarowano opcjonalnych plików cookies ani dostawców dla tej strony.",
    declarationLastUpdated: (date) => `Wykaz plików cookies zaktualizowano ${date}.`,
    declarationCategories: {
      necessary: "niezbędne",
      preferences: "preferencje",
      analytics: "analityczne",
      marketing: "marketingowe",
      unclassified: "niesklasyfikowane"
    },
    categories: polishCategories
  }
};

const accent = "var(--nova-cookies-accent, #1238f2)";
const text = "var(--nova-cookies-text, #1f2328)";
const muted = "var(--nova-cookies-muted, #525a66)";
const border = "var(--nova-cookies-border, #d9dde4)";

const styles = {
  preferencesButton: {
    position: "fixed",
    bottom: 12,
    left: 12,
    zIndex: 50,
    borderRadius: 6,
    border: `1px solid ${border}`,
    background: "#ffffff",
    color: text,
    padding: "8px 12px",
    fontSize: 12,
    fontWeight: 700,
    boxShadow: "0 1px 6px rgba(15, 23, 42, 0.12)",
    cursor: "pointer"
  },
  bannerPanel: {
    position: "fixed",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 50,
    borderTop: `1px solid ${border}`,
    background: "#ffffff",
    padding: "28px 5vw",
    boxShadow: "0 -18px 55px rgba(15, 23, 42, 0.16)",
    color: text
  },
  bannerLayout: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) minmax(240px, 360px)",
    alignItems: "center",
    gap: 48,
    maxWidth: 1600,
    margin: "0 auto"
  },
  bannerTitle: {
    margin: "0 0 16px",
    fontSize: 24,
    lineHeight: 1.2,
    fontWeight: 800,
    color: "#080b11"
  },
  bannerCopy: {
    margin: 0,
    maxWidth: 900,
    fontSize: 18,
    lineHeight: 1.75,
    color: text
  },
  inlineButton: {
    border: 0,
    background: "transparent",
    color: accent,
    padding: 0,
    font: "inherit",
    fontWeight: 600,
    textDecoration: "underline",
    cursor: "pointer"
  },
  detailsButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: 12,
    marginTop: 28,
    border: 0,
    background: "transparent",
    color: accent,
    padding: 0,
    fontSize: 16,
    fontWeight: 800,
    cursor: "pointer"
  },
  detailsArrow: {
    fontSize: 30,
    lineHeight: 1
  },
  bannerActions: {
    display: "grid",
    gap: 16,
    borderLeft: `1px solid ${border}`,
    paddingLeft: 48
  },
  primaryButton: {
    minHeight: 56,
    borderRadius: 6,
    border: `2px solid ${accent}`,
    background: accent,
    color: "#ffffff",
    padding: "14px 20px",
    fontSize: 17,
    fontWeight: 800,
    cursor: "pointer"
  },
  secondaryButton: {
    minHeight: 56,
    borderRadius: 6,
    border: `2px solid ${accent}`,
    background: "#ffffff",
    color: accent,
    padding: "14px 20px",
    fontSize: 17,
    fontWeight: 800,
    cursor: "pointer"
  },
  modal: {
    position: "fixed",
    left: "50%",
    top: "50%",
    zIndex: 60,
    width: "min(calc(100vw - 32px), 1060px)",
    maxHeight: "min(92dvh, 920px)",
    transform: "translate(-50%, -50%)",
    display: "grid",
    gridTemplateRows: "auto minmax(0, 1fr) auto",
    borderRadius: 8,
    border: `1px solid ${border}`,
    background: "#ffffff",
    color: text,
    boxShadow: "0 28px 90px rgba(15, 23, 42, 0.28)",
    overflow: "hidden"
  },
  modalHeader: {
    borderBottom: `1px solid ${border}`
  },
  tabs: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))"
  },
  tab: {
    minHeight: 76,
    border: 0,
    borderBottom: "4px solid transparent",
    background: "#ffffff",
    color: text,
    fontSize: 17,
    fontWeight: 800,
    cursor: "pointer"
  },
  tabActive: {
    color: accent,
    borderBottomColor: accent
  },
  tabPanel: {
    overflow: "auto",
    padding: "28px 32px"
  },
  modalTitle: {
    margin: "0 0 10px",
    fontSize: 24,
    lineHeight: 1.25,
    color: text
  },
  copy: {
    margin: 0,
    fontSize: 16,
    lineHeight: 1.6,
    color: muted
  },
  consentSummary: {
    display: "flex",
    justifyContent: "space-between",
    gap: 16,
    marginTop: 22,
    border: `1px solid ${border}`,
    borderRadius: 6,
    padding: "14px 16px",
    color: text
  },
  categoryList: {
    display: "grid",
    gap: 0,
    borderTop: `1px solid ${border}`
  },
  categoryRow: {
    borderBottom: `1px solid ${border}`,
    padding: "22px 0"
  },
  rowTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 24
  },
  categoryText: {
    display: "flex",
    alignItems: "center",
    minWidth: 0,
    gap: 16,
    border: 0,
    background: "transparent",
    color: text,
    padding: 0,
    font: "inherit",
    textAlign: "left",
    cursor: "pointer"
  },
  chevron: {
    display: "inline-flex",
    width: 24,
    flex: "0 0 24px",
    alignItems: "center",
    justifyContent: "center",
    color: text,
    fontSize: 24,
    lineHeight: 1,
    transition: "transform 160ms ease"
  },
  categoryTitle: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    margin: 0,
    fontSize: 18,
    lineHeight: 1.2,
    color: text
  },
  categoryBadge: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 24,
    height: 24,
    borderRadius: 999,
    background: "#e5e7eb",
    color: "#3f4652",
    fontSize: 13,
    fontWeight: 800,
    padding: "0 7px"
  },
  categoryCopy: {
    margin: "18px 0 0 64px",
    maxWidth: 880,
    fontSize: 17,
    lineHeight: 1.55,
    color: text
  },
  inlineDeclarations: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
    margin: "14px 0 0 64px"
  },
  inlineDeclaration: {
    borderRadius: 999,
    background: "#f1f5f9",
    color: "#334155",
    padding: "6px 10px",
    fontSize: 12,
    fontWeight: 700
  },
  switch: {
    position: "relative",
    width: 76,
    height: 44,
    flex: "0 0 auto",
    border: 0,
    borderRadius: 999,
    padding: 4,
    cursor: "pointer"
  },
  switchOn: {
    background: accent
  },
  switchOff: {
    background: "#151719"
  },
  switchDisabled: {
    cursor: "not-allowed"
  },
  switchKnob: {
    display: "block",
    width: 36,
    height: 36,
    borderRadius: 999,
    background: "#ffffff",
    transition: "transform 160ms ease"
  },
  declarationList: {
    display: "grid",
    gap: 10,
    marginTop: 24
  },
  declarationItem: {
    display: "grid",
    gap: 5,
    border: `1px solid ${border}`,
    borderRadius: 6,
    padding: "12px 14px",
    color: text
  },
  lastUpdated: {
    margin: "18px 0 0",
    color: muted,
    fontSize: 14
  },
  policyLinks: {
    display: "inline-flex",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 18,
    fontSize: 15
  },
  policySeparator: {
    color: accent,
    marginRight: 8
  },
  policyLink: {
    color: accent,
    fontWeight: 800,
    textDecoration: "none"
  },
  actions: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: 10,
    borderTop: `1px solid ${border}`,
    padding: "16px 24px"
  },
  actionButton: {
    minHeight: 56,
    borderRadius: 6,
    border: `2px solid ${accent}`,
    background: accent,
    color: "#ffffff",
    padding: "14px 18px",
    fontSize: 16,
    fontWeight: 800,
    cursor: "pointer"
  },
  actionButtonPrimary: {
    minHeight: 56,
    borderRadius: 6,
    border: `2px solid ${accent}`,
    background: accent,
    color: "#ffffff",
    padding: "14px 18px",
    fontSize: 16,
    fontWeight: 800,
    cursor: "pointer"
  }
} satisfies Record<string, CSSProperties>;

import type {
  NovaConsentCategoryName,
  NovaConsentCmpMode,
  NovaConsentRegionPolicy
} from "./consent";
import type {
  NovaConsentPolicyLink,
  NovaConsentLocale,
  NovaCookieDeclaration
} from "./nova-consent-banner";

export type NovaGoogleProduct =
  | "gtm"
  | "ga4"
  | "google_ads"
  | "adsense"
  | "ad_manager"
  | "admob"
  | "other_google";

export type NovaCertifiedCmpProvider = "google_privacy_messaging" | "external_certified_tcf";
export type NovaConsentQaStatus = "draft" | "blocked" | "ready_for_review" | "approved";

export type NovaConsentCopyApproval = {
  version: string;
  bannerTitle?: string;
  bannerCopy?: string;
  preferencesCopy?: string;
  aboutCopy?: string;
  approvedBy?: string;
  approvedAt?: string;
};

export type NovaConsentLegalApproval = {
  approver: string;
  approvedAt: string;
  customCmpPostureApproved: boolean;
  regionPolicyApproved: boolean;
  vendorDeclarationApproved: boolean;
  googlePublisherTcfApproved?: boolean;
  unclassifiedVendorsApproved?: boolean;
  notes?: string;
};

export type NovaAdTechProvider = {
  name: string;
  categories: NovaConsentCategoryName[];
  products?: NovaGoogleProduct[];
  privacyPolicyUrl?: string;
  googleAdTechProviderId?: string;
  purposes: string[];
};

export type NovaCertifiedCmpConfig = {
  provider: NovaCertifiedCmpProvider;
  cmpId?: string;
  tcfVersion?: string;
  configurationUrl?: string;
  notes?: string;
};

export type NovaCookiesManifest = {
  schemaVersion: 1;
  siteId: string;
  domain: string;
  cmpMode: NovaConsentCmpMode;
  regionPolicy: NovaConsentRegionPolicy;
  copy: NovaConsentCopyApproval;
  legalApproval?: NovaConsentLegalApproval;
  googleProducts: NovaGoogleProduct[];
  googleAdDataDisclosureUrl?: string;
  certifiedCmp?: NovaCertifiedCmpConfig;
  adTechProviders: NovaAdTechProvider[];
  cookieDeclarationLastUpdated: string;
  cookieDeclarations: NovaCookieDeclaration[];
  policyUrls: {
    cookie?: string;
    privacy?: string;
    terms?: string;
  };
  qa: {
    status: NovaConsentQaStatus;
    evidencePath?: string;
    completedBy?: string;
    completedAt?: string;
  };
  serverSideConsentLogging?: {
    enabled: boolean;
    pii: "none";
    endpointDescription?: string;
  };
};

const publisherProducts = new Set<NovaGoogleProduct>(["adsense", "ad_manager", "admob"]);
const googleAdProducts = new Set<NovaGoogleProduct>(["google_ads", "adsense", "ad_manager", "admob"]);

export function manifestUsesGooglePublisherAds(manifest: Pick<NovaCookiesManifest, "googleProducts">) {
  return manifest.googleProducts.some((product) => publisherProducts.has(product));
}

export function manifestUsesGoogleAdProducts(manifest: Pick<NovaCookiesManifest, "googleProducts">) {
  return manifest.googleProducts.some((product) => googleAdProducts.has(product));
}

export function createNovaPolicyLinksFromManifest(manifest: Pick<NovaCookiesManifest, "policyUrls">, locale: NovaConsentLocale = "en"): NovaConsentPolicyLink[] {
  const labels = locale === "pl"
    ? { cookie: "Polityka cookies", privacy: "Polityka prywatności", terms: "Regulamin" }
    : { cookie: "Cookie policy", privacy: "Privacy policy", terms: "Terms" };
  const links: NovaConsentPolicyLink[] = [];
  if (manifest.policyUrls.cookie) links.push({ label: labels.cookie, href: manifest.policyUrls.cookie });
  if (manifest.policyUrls.privacy) links.push({ label: labels.privacy, href: manifest.policyUrls.privacy });
  if (manifest.policyUrls.terms) links.push({ label: labels.terms, href: manifest.policyUrls.terms });
  return links;
}

export function createNovaAdTechDisclosure(manifest: NovaCookiesManifest) {
  const providers = manifest.adTechProviders.map((provider) => ({
    name: provider.name,
    categories: provider.categories,
    products: provider.products ?? [],
    purposes: provider.purposes,
    privacyPolicyUrl: provider.privacyPolicyUrl,
    googleAdTechProviderId: provider.googleAdTechProviderId
  }));

  return {
    siteId: manifest.siteId,
    domain: manifest.domain,
    cmpMode: manifest.cmpMode,
    googleProducts: manifest.googleProducts,
    googleAdDataDisclosureUrl: manifest.googleAdDataDisclosureUrl,
    providers
  };
}

export function validateNovaCookiesManifest(manifest: NovaCookiesManifest) {
  const issues: string[] = [];

  if (manifest.schemaVersion !== 1) issues.push("schemaVersion must be 1.");
  if (!manifest.siteId) issues.push("siteId is required.");
  if (!manifest.domain) issues.push("domain is required.");
  if (!manifest.copy.version) issues.push("copy.version is required.");
  if (!manifest.policyUrls.cookie) issues.push("policyUrls.cookie is required.");
  if (!manifest.policyUrls.privacy) issues.push("policyUrls.privacy is required.");
  if (!manifest.cookieDeclarationLastUpdated) issues.push("cookieDeclarationLastUpdated is required.");

  if (manifestUsesGoogleAdProducts(manifest) && !manifest.googleAdDataDisclosureUrl) {
    issues.push("googleAdDataDisclosureUrl is required when Google ad products are used.");
  }

  if (manifestUsesGooglePublisherAds(manifest) && manifest.cmpMode === "nova") {
    issues.push("Google publisher ads require google_publisher_tcf or external_certified_tcf CMP mode.");
  }

  if (manifest.cmpMode === "google_publisher_tcf" && manifest.certifiedCmp?.provider !== "google_privacy_messaging") {
    issues.push("google_publisher_tcf mode requires certifiedCmp.provider to be google_privacy_messaging.");
  }

  if (manifest.cmpMode === "external_certified_tcf" && manifest.certifiedCmp?.provider !== "external_certified_tcf") {
    issues.push("external_certified_tcf mode requires certifiedCmp.provider to be external_certified_tcf.");
  }

  if ((manifest.cmpMode === "google_publisher_tcf" || manifest.cmpMode === "external_certified_tcf") && manifest.regionPolicy !== "eea_uk_ch") {
    issues.push("Publisher TCF modes must use the eea_uk_ch region policy.");
  }

  const hasUnclassified = manifest.cookieDeclarations.some((declaration) => declaration.category === "unclassified");
  if (hasUnclassified && !manifest.legalApproval?.unclassifiedVendorsApproved) {
    issues.push("Unclassified cookie declarations require explicit legal approval.");
  }

  if (manifest.qa.status === "approved") {
    if (!manifest.qa.evidencePath) issues.push("Approved QA status requires qa.evidencePath.");
    if (!manifest.legalApproval) {
      issues.push("Approved QA status requires legalApproval.");
    } else {
      if (!manifest.legalApproval.regionPolicyApproved) issues.push("Legal approval must approve the region policy.");
      if (!manifest.legalApproval.vendorDeclarationApproved) issues.push("Legal approval must approve vendor declarations.");
      if (manifest.cmpMode === "nova" && !manifest.legalApproval.customCmpPostureApproved) {
        issues.push("Nova-only production use requires legal approval for the custom CMP posture.");
      }
      if (manifestUsesGooglePublisherAds(manifest) && !manifest.legalApproval.googlePublisherTcfApproved) {
        issues.push("Google publisher ad use requires legal approval for certified TCF posture.");
      }
    }
  }

  return issues;
}

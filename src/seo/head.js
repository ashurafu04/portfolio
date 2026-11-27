import { LOCALES, DEFAULT_LANGUAGE } from "../i18n/config";
import { SITE_URL, PORTRAIT, OG_IMAGE, CONTENT_UPDATED } from "./site";
import { buildStructuredData } from "./structuredData";

const escapeAttr = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// JSON inside <script> must not be able to close the tag early.
const escapeJsonForScript = (json) => json.replace(/</g, "\\u003c");

const pageUrl = (language) => `${SITE_URL}${LOCALES[language].path}`;

// Shared by the prerender and in-place language switching so visible copy,
// canonical URL, social previews, and the identity graph stay in one locale.
function localizedMeta(language, t) {
  return [
    ["name", "description", t.meta.description],
    ["property", "og:url", pageUrl(language)],
    ["property", "og:locale", LOCALES[language].ogLocale],
    ["property", "og:title", t.meta.title],
    ["property", "og:description", t.meta.ogDescription],
    ["property", "og:image:alt", t.meta.title],
    ["name", "twitter:title", t.meta.title],
    ["name", "twitter:description", t.meta.ogDescription],
    ["name", "twitter:image:alt", t.meta.title],
  ];
}

// Language-specific <head> tags for one prerendered page. Language-neutral
// tags (charset, robots, og:image, fonts, boot script) stay in index.html.
export function renderHead(language, t) {
  const url = pageUrl(language);
  const alternates = Object.keys(LOCALES).map(
    (lang) => `<link rel="alternate" hreflang="${lang}" href="${pageUrl(lang)}" />`
  );
  const ogAlternates = Object.entries(LOCALES)
    .filter(([lang]) => lang !== language)
    .map(([, locale]) => `<meta property="og:locale:alternate" content="${locale.ogLocale}" />`);
  const structuredData = JSON.stringify(buildStructuredData(language, t));

  return [
    `<title>${escapeAttr(t.meta.title)}</title>`,
    `<link rel="canonical" href="${url}" />`,
    ...alternates,
    `<link rel="alternate" hreflang="x-default" href="${pageUrl(DEFAULT_LANGUAGE)}" />`,
    ...localizedMeta(language, t).map(
      ([attribute, key, value]) => `<meta ${attribute}="${key}" content="${escapeAttr(value)}" />`
    ),
    ...ogAlternates,
    `<script type="application/ld+json">${escapeJsonForScript(structuredData)}</script>`,
  ].join("\n    ");
}

export function updateDocumentHead(language, t) {
  document.documentElement.lang = LOCALES[language].htmlLang;
  document.title = t.meta.title;
  document.querySelector('link[rel="canonical"]')?.setAttribute("href", pageUrl(language));
  for (const [attribute, key, value] of localizedMeta(language, t)) {
    document.querySelector(`meta[${attribute}="${key}"]`)?.setAttribute("content", value);
  }
  document.querySelectorAll('meta[property="og:locale:alternate"]').forEach((tag) => tag.remove());
  for (const [lang, locale] of Object.entries(LOCALES)) {
    if (lang === language) continue;
    const tag = document.createElement("meta");
    tag.setAttribute("property", "og:locale:alternate");
    tag.setAttribute("content", locale.ogLocale);
    document.head.appendChild(tag);
  }
  const structuredData = document.querySelector('script[type="application/ld+json"]');
  if (structuredData) structuredData.textContent = JSON.stringify(buildStructuredData(language, t));
}

export function renderSitemap() {
  const alternates = [
    ...Object.keys(LOCALES).map(
      (lang) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${pageUrl(lang)}" />`
    ),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${pageUrl(DEFAULT_LANGUAGE)}" />`,
  ].join("\n");

  const urls = Object.keys(LOCALES).map(
    (lang) => `  <url>
    <loc>${pageUrl(lang)}</loc>
    <lastmod>${CONTENT_UPDATED}</lastmod>
${alternates}
    <image:image>
      <image:loc>${SITE_URL}${PORTRAIT.path}</image:loc>
    </image:image>
    <image:image>
      <image:loc>${SITE_URL}${OG_IMAGE.path}</image:loc>
    </image:image>
  </url>`
  );

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join("\n")}
</urlset>
`;
}

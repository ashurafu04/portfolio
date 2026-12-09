// End-to-end checks against the production build (run `npm run build` first).
//
// Guards the invariants the site's SEO and accessibility depend on:
//   - Each language URL ships complete, correctly localized HTML (portrait,
//     copy, canonical, hreflang, JSON-LD) before any JavaScript runs.
//   - React hydrates that markup instead of discarding it (a hydration
//     failure silently falls back to a client render and replaces the DOM).
//   - Theme and language work across hydration, switching and history.
//   - Accent text meets WCAG AA contrast in both themes.
//   - The page is complete with JavaScript disabled.
//
// Exits non-zero on any failure.
import { preview } from "vite";
import { chromium } from "playwright";
import en from "../src/i18n/locales/en.js";
import fr from "../src/i18n/locales/fr.js";

const SITE_URL = "https://achrafmalki.dev";
const PORTRAIT = "/achraf-malki.png";
const CASE_IDS = ["magma", "chamiong", "dxc", "previzma", "sgg", "qodeep"];
const PAGES = [
  { path: "/", lang: "en", dict: en, cv: { file: "cv_eng", name: "Achraf-Malki-CV-EN.pdf" } },
  { path: "/fr/", lang: "fr", dict: fr, cv: { file: "cv_fr", name: "Achraf-Malki-CV-FR.pdf" } },
];
const failures = [];

function check(condition, message) {
  console.log(`${condition ? "PASS" : "FAIL"}  ${message}`);
  if (!condition) failures.push(message);
}

function trackErrors(page, baseUrl) {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("response", (response) => {
    if (response.url().startsWith(baseUrl) && response.status() >= 400) {
      errors.push(`${response.status()} ${response.url()}`);
    }
  });
  return errors;
}

async function checkStaticHtml(baseUrl) {
  for (const { path, lang, dict, cv } of PAGES) {
    const html = await (await fetch(new URL(path, baseUrl))).text();
    const tag = `[html ${path}]`;
    const pageUrl = `${SITE_URL}${path}`;

    check(html.includes(`<html lang="${lang}">`), `${tag} <html lang="${lang}">`);
    check(
      new RegExp(`<img[^>]+src="${PORTRAIT.replace(".", "\\.")}"[^>]+alt="${dict.hero.portraitAlt.replace("'", "&#x27;")}"`).test(html),
      `${tag} contains the portrait <img> with localized alt text`
    );
    check(html.includes(dict.hero.role.replace("&", "&amp;")), `${tag} hero copy is in the page language`);
    check((html.match(/<h1[\s>]/g) || []).length === 1, `${tag} exactly one <h1>`);
    check(
      /<picture><source type="image\/webp" srcSet="[^"]*portrait-400[^"]*400w[^"]*portrait-800[^"]*800w"/.test(html),
      `${tag} portrait <picture> offers 400w/800w WebP sources`
    );
    check(!/<link rel="preload"[^>]*achraf-malki\.png/.test(html), `${tag} no preload of the full-size canonical PNG`);
    check(!/<!--app-(html|head)-->/.test(html), `${tag} prerender placeholders were replaced`);
    check(html.includes(`<link rel="canonical" href="${pageUrl}" />`), `${tag} self-referencing canonical`);
    const cvLinks = [...html.matchAll(/<a[^>]+href="(\/assets\/cv_[^"]+\.pdf)"[^>]*>/g)];
    check(
      cvLinks.length === 2 && cvLinks.every(([, href]) => href.startsWith(`/assets/${cv.file}-`)),
      `${tag} both resume links point to ${cv.file}.pdf`
    );
    check(cvLinks.some(([tagHtml]) => tagHtml.includes(`download="${cv.name}"`)), `${tag} resume downloads as ${cv.name}`);
    for (const alt of PAGES) {
      check(
        html.includes(`<link rel="alternate" hreflang="${alt.lang}" href="${SITE_URL}${alt.path}" />`),
        `${tag} hreflang alternate for ${alt.lang}`
      );
    }
    check(html.includes(`hreflang="x-default" href="${SITE_URL}/"`), `${tag} hreflang x-default`);

    const jsonLd = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const graph = jsonLd["@graph"];
    const person = graph.find((node) => node["@type"] === "Person");
    const profilePage = graph.find((node) => node["@type"] === "ProfilePage");
    check(person.image.contentUrl === `${SITE_URL}${PORTRAIT}`, `${tag} Person.image is the canonical portrait`);
    check(profilePage.url === pageUrl && profilePage.inLanguage === lang, `${tag} ProfilePage matches the URL and language`);
    check(profilePage.primaryImageOfPage["@id"] === person.image["@id"], `${tag} ProfilePage.primaryImageOfPage is the portrait`);
    check(person["@id"] === `${SITE_URL}/#person`, `${tag} both locales share a single person identity`);
    check(person.givenName === "Achraf" && person.familyName === "Malki", `${tag} identity has explicit name components`);
    check(
      person.workLocation.address.addressLocality === "Rabat" && person.workLocation.address.addressCountry === "MA" && html.includes("Rabat"),
      `${tag} professional location agrees with visible biography`
    );
    check(person.description === dict.hero.description, `${tag} identity biography matches the visible locale`);
    check(!/emsi|student|étudiant|élève-ingénieur|alumniOf|educationalOrganization|\bfounder\b|\bfondateur\b|\bCTO\b/i.test(html), `${tag} HTML and schema preserve professional positioning`);
    const caseStudies = graph.filter((node) => node["@type"] === "CreativeWork");
    check(caseStudies.length === CASE_IDS.length, `${tag} only the published cases appear in the graph`);
    for (const id of CASE_IDS) {
      const item = caseStudies.find((node) => node.url === `${pageUrl}#${id}`);
      check(
        item && item.author["@id"] === person["@id"] && html.includes(`<article id="${id}"`) && html.includes(`href="#${id}"`),
        `${tag} ${id} has an authored case study and a real permalink target`
      );
      check(
        item?.description === `${dict.projects.cases[id].role}. ${dict.projects.cases[id].description}` && !("temporalCoverage" in item),
        `${tag} ${id} includes the localized contribution without dates`
      );
    }
    check(
      person.hasCredential.length === 4 && person.hasCredential.every((credential) => html.includes(`href="${credential.url.replace(/&/g, "&amp;")}"`)),
      `${tag} structured credentials link to visible issuer verification pages`
    );
  }

  const portrait = await fetch(new URL(PORTRAIT, baseUrl));
  check(portrait.status === 200 && portrait.headers.get("content-type") === "image/png", `${PORTRAIT} is served as image/png`);

  const sitemap = await (await fetch(new URL("/sitemap.xml", baseUrl))).text();
  for (const { path } of PAGES) {
    check(sitemap.includes(`<loc>${SITE_URL}${path}</loc>`), `sitemap lists ${path}`);
  }
  check(sitemap.includes(`<image:loc>${SITE_URL}${PORTRAIT}</image:loc>`), "sitemap lists the portrait");
}

async function checkHydration(browser, baseUrl, { name, path = "/", storage = {}, expect }) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await context.addInitScript((entries) => {
    for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, value);
  }, storage);
  const page = await context.newPage();
  const errors = trackErrors(page, baseUrl);
  const portraitRequests = [];
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (pathname === PORTRAIT || /\/portrait-\d+.*\.webp$/.test(pathname)) portraitRequests.push(pathname);
  });

  // Hold the app bundle so the prerendered DOM can be captured before React runs.
  let releaseBundle;
  const bundleHeld = new Promise((resolve) => (releaseBundle = resolve));
  await page.route(/\/assets\/index-[^/]+\.js$/, async (route) => {
    await bundleHeld;
    await route.continue();
  });

  await page.goto(new URL(path, baseUrl).href, { waitUntil: "commit" });
  const heading = await page.waitForSelector("#hero h1", { state: "attached" });
  const portrait = await page.$(`#hero img[src="${PORTRAIT}"]`);
  await page.waitForFunction(() =>
    [...document.styleSheets].some((sheet) => sheet.href?.includes("/assets/index-"))
  );

  const visibleIconVariant = () =>
    page.$eval('#hero a[href*="github"]', (link) =>
      [...link.querySelectorAll("img")]
        .filter((img) => getComputedStyle(img).display !== "none")
        .map((img) => img.dataset.themeOnly)
        .join(",")
    );

  check(await visibleIconVariant() === expect.theme, `[${name}] before hydration: only the ${expect.theme} icon is visible`);

  releaseBundle();
  await page.waitForFunction(() =>
    Object.keys(document.querySelector("#hero h1")).some((key) => key.startsWith("__reactFiber"))
  );
  await page.waitForTimeout(800);

  check(await heading.evaluate((node) => node.isConnected), `[${name}] React hydrated the server <h1> instead of replacing it`);
  check(portrait && (await portrait.evaluate((node) => node.isConnected)), `[${name}] React hydrated the server portrait <img>`);
  check(await visibleIconVariant() === expect.theme, `[${name}] after hydration: only the ${expect.theme} icon is visible`);

  const dict = expect.lang === "fr" ? fr : en;
  check(await page.evaluate(() => document.documentElement.lang) === expect.lang, `[${name}] <html lang> is ${expect.lang}`);
  check((await page.textContent("#hero p")).trim() === dict.hero.role, `[${name}] hero role is in ${expect.lang}`);
  const themeLabel = expect.theme === "dark" ? dict.nav.themeLight : dict.nav.themeDark;
  check(
    await page.getAttribute("nav [class*='themeButton']", "aria-label") === themeLabel,
    `[${name}] theme toggle label matches the ${expect.theme} theme`
  );
  check(
    portraitRequests.length > 0 && portraitRequests.every((pathname) => pathname.endsWith(".webp")),
    `[${name}] browser loads the WebP portrait, not the canonical PNG (${portraitRequests.join(", ")})`
  );
  check(errors.length === 0, `[${name}] no console errors${errors.length ? `:\n      ${errors.join("\n      ")}` : ""}`);

  await context.close();
}

// The whole hero (portrait to resume buttons) must fit a 375x667 phone in
// both languages, starting below the fixed nav island rather than under it.
async function checkMobileHero(browser, baseUrl) {
  for (const { path } of PAGES) {
    const context = await browser.newContext({
      viewport: { width: 375, height: 667 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    await page.goto(new URL(path, baseUrl).href, { waitUntil: "networkidle" });
    await page.waitForTimeout(900); // hero entrance animation

    const layout = await page.evaluate(() => {
      const island = document.querySelector('[class*="mobileNavIsland"]');
      const wrapper = island.closest("header");
      const buttons = [...document.querySelectorAll('#hero [class*="cvButtons"] a')].map((a) => a.getBoundingClientRect());
      return {
        // Resting position: the bar auto-hides on idle, so measure from its CSS offset
        navBottom: parseFloat(getComputedStyle(wrapper).top) + island.offsetHeight,
        photoTop: document.querySelector("#hero img").getBoundingClientRect().top,
        buttonsBottom: Math.max(...buttons.map((b) => b.bottom)),
        buttonRows: new Set(buttons.map((b) => Math.round(b.top))).size,
        overflowX: document.documentElement.scrollWidth > window.innerWidth,
      };
    });

    const air = Math.round(layout.photoTop - layout.navBottom);
    check(air >= 12, `[mobile ${path}] portrait starts ${air}px below the nav (>= 12px)`);
    check(layout.buttonsBottom <= 667, `[mobile ${path}] full hero fits a 375x667 viewport (ends at ${Math.round(layout.buttonsBottom)}px)`);
    check(layout.buttonRows === 1, `[mobile ${path}] resume buttons share one row`);
    check(!layout.overflowX, `[mobile ${path}] no horizontal overflow`);
    await context.close();
  }
}

async function checkLanguageSwitch(browser, baseUrl) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const errors = trackErrors(page, baseUrl);
  await page.goto(new URL("/#skills", baseUrl).href, { waitUntil: "networkidle" });
  await page.evaluate(() => (window.__noReload = true));

  await page.click('nav [class*="desktopNav"] a[hreflang="fr"]');
  await page.waitForFunction(() => document.documentElement.lang === "fr");
  check(new URL(page.url()).pathname === "/fr/" && new URL(page.url()).hash === "#skills", "[switch] FR link moves to /fr/ and keeps the #section");
  check(await page.evaluate(() => window.__noReload === true), "[switch] language changes without a page reload");
  check(await page.title() === fr.meta.title, "[switch] document title is French");
  await checkLocalizedHead(page, "/fr/", fr);
  check((await page.textContent("#hero p")).trim() === fr.hero.role, "[switch] page copy is French");
  check(
    (await page.$$eval('#hero a[href$=".pdf"]', (links) => links.map((link) => link.getAttribute("href")))).every((href) => href.includes("/cv_fr-")),
    "[switch] both French resume links switch to the French CV"
  );

  await page.goBack();
  await page.waitForFunction(() => document.documentElement.lang === "en");
  await checkLocalizedHead(page, "/", en);
  check((await page.textContent("#hero p")).trim() === en.hero.role, "[switch] browser Back restores English");
  check(
    (await page.$$eval('#hero a[href$=".pdf"]', (links) => links.map((link) => link.getAttribute("href")))).every((href) => href.includes("/cv_eng-")),
    "[switch] browser Back restores both English resume links"
  );
  check(errors.length === 0, `[switch] no console errors${errors.length ? `:\n      ${errors.join("\n      ")}` : ""}`);

  await context.close();
}

async function checkLocalizedHead(page, path, dict) {
  const head = await page.evaluate(() => ({
    canonical: document.querySelector('link[rel="canonical"]').href,
    ogUrl: document.querySelector('meta[property="og:url"]').content,
    ogTitle: document.querySelector('meta[property="og:title"]').content,
    ogDescription: document.querySelector('meta[property="og:description"]').content,
    twitterDescription: document.querySelector('meta[name="twitter:description"]').content,
    locale: document.querySelector('meta[property="og:locale"]').content,
    alternate: document.querySelector('meta[property="og:locale:alternate"]').content,
    graph: JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)["@graph"],
  }));
  const profile = head.graph.find((node) => node["@type"] === "ProfilePage");
  const person = head.graph.find((node) => node["@type"] === "Person");
  check(head.canonical === `${SITE_URL}${path}` && head.ogUrl === head.canonical, `[switch ${path}] canonical and social URL follow the visible page`);
  check(
    head.ogTitle === dict.meta.title && head.ogDescription === dict.meta.ogDescription && head.twitterDescription === dict.meta.ogDescription,
    `[switch ${path}] social previews follow the visible language`
  );
  check(
    head.locale === (path === "/fr/" ? "fr_FR" : "en_US") && head.alternate === (path === "/fr/" ? "en_US" : "fr_FR"),
    `[switch ${path}] Open Graph locale and alternate switch together`
  );
  check(
    profile.url === head.canonical && person.description === dict.hero.description,
    `[switch ${path}] identity graph follows the visible language`
  );
}

async function checkCasePermalinks(browser, baseUrl) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  const errors = trackErrors(page, baseUrl);
  for (const { path, dict } of PAGES) {
    await page.goto(new URL(`${path}#sgg`, baseUrl).href, { waitUntil: "networkidle" });
    const activeLabel = await page.getAttribute('#projects button[aria-current="true"]', "aria-label");
    check(activeLabel?.includes(dict.projects.cases.sgg.h3), `[permalink ${path}] direct URL selects the requested case`);
    const alignment = await page.$eval("#sgg", (card) => {
      const track = card.closest('[class*="carouselTrack"]');
      return Math.abs(card.getBoundingClientRect().left - track.getBoundingClientRect().left);
    });
    check(alignment < 3, `[permalink ${path}] requested case is visible in the carousel`);
    const projectLinks = await page.$$eval("#projects a", (links) => links.map((link) => link.getAttribute("href")));
    check(
      projectLinks.length === CASE_IDS.length && projectLinks.every((href) => CASE_IDS.some((id) => href === `#${id}`)),
      `[permalink ${path}] case links are local destinations, with no private repository links`
    );
    await page.evaluate(() => { window.location.hash = "previzma"; });
    await page.waitForFunction(() => document.querySelector('#projects button[aria-current="true"]')?.getAttribute("aria-label").includes("PREVIZMA"));
    check(true, `[permalink ${path}] fragment navigation selects another case`);
    await page.goBack();
    await page.waitForFunction(() => window.location.hash === "#sgg" && document.querySelector('#projects button[aria-current="true"]')?.getAttribute("aria-label").includes("SGG"));
    check(true, `[permalink ${path}] browser Back restores the previous case`);
    const targetLanguage = path === "/" ? "fr" : "en";
    await page.click(`nav [class*="desktopNav"] a[hreflang="${targetLanguage}"]`);
    await page.waitForFunction((lang) => document.documentElement.lang === lang, targetLanguage);
    check(new URL(page.url()).hash === "#sgg", `[permalink ${path}] language switch preserves the case destination`);
  }
  check(errors.length === 0, `[permalink] no console errors${errors.length ? `: ${errors.join("; ")}` : ""}`);
  await context.close();
}

async function checkScrollspy(browser, baseUrl) {
  for (const { path, dict } of PAGES) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto(new URL(path, baseUrl).href, { waitUntil: "networkidle" });
    await page.locator('nav [class*="desktopNav"] a[href="#certifications"]').click();
    // Leaving the dock recreates the visibility effect. It must not leave
    // the click animation lock permanently enabled.
    await page.mouse.move(10, 450);
    await page.waitForTimeout(950);
    for (const id of ["skills", "projects", "contact", "hero"]) {
      await page.locator(`#${id}`).evaluate((section) => {
        window.scrollTo({ top: window.scrollY + section.getBoundingClientRect().top - 100, behavior: "instant" });
      });
      const updated = await page.waitForFunction(
        (sectionId) => document.querySelector('nav [class*="desktopNav"] a[aria-current="page"]')?.getAttribute("href") === `#${sectionId}`,
        id,
        { timeout: 2000 }
      ).then(() => true, () => false);
      check(updated, `[scrollspy ${path}] manual scroll updates the active link to ${id} after leaving the dock`);
      check(new URL(page.url()).hash === "#certifications", `[scrollspy ${path}] manual scroll preserves the explicit navigation hash`);
    }
    await context.close();

    const mobileContext = await browser.newContext({ viewport: { width: 375, height: 812 }, reducedMotion: "reduce" });
    const mobile = await mobileContext.newPage();
    await mobile.goto(new URL(path, baseUrl).href, { waitUntil: "networkidle" });
    await mobile.getByRole("button", { name: dict.nav.openMenu, exact: true }).click();
    await mobile.locator('nav [class*="mobileDrawer"] a[href="#certifications"]').click();
    // Stop in a different section before the click animation lock expires.
    await mobile.locator("#skills").evaluate((section) => {
      window.scrollTo({ top: window.scrollY + section.getBoundingClientRect().top - 100, behavior: "instant" });
    });
    const reconciled = await mobile.waitForFunction(
      () => document.querySelector('nav [class*="mobileDrawer"] a[aria-current="page"]')?.getAttribute("href") === "#skills",
      null,
      { timeout: 2000 }
    ).then(() => true, () => false);
    check(reconciled, `[scrollspy mobile ${path}] closing the menu and interrupting navigation reconciles the active section`);
    check(await mobile.locator('#primary-navigation').getAttribute("aria-hidden") === "true", `[scrollspy mobile ${path}] navigation still closes the drawer`);
    check(new URL(mobile.url()).hash === "#certifications", `[scrollspy mobile ${path}] scrolling does not rewrite the navigation hash`);
    await mobileContext.close();
  }
}

// Text colour is blended with the element's opacity before measuring, so
// de-emphasised text is judged by what is actually painted.
const CONTRAST_TARGETS = {
  "hero tagline": { selector: '#hero [class*="tagline"]' },
  "case subtitle": { selector: '#projects [class*="subtitle"]' },
  "certification Verify link": { selector: '#certifications [class*="verifyLink"]' },
  "certification meta text": { selector: '#certifications [class*="certMeta"]' },
  "active language pill": { selector: '[class*="pillSegmentActive"]', onOwnBackground: true },
};

async function checkContrast(browser, baseUrl) {
  for (const theme of ["light", "dark"]) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: theme });
    const page = await context.newPage();
    await page.goto(baseUrl, { waitUntil: "networkidle" });

    const results = await page.evaluate((targets) => {
      const channels = (color) => color.match(/[\d.]+/g).slice(0, 3).map(Number);
      const luminance = (rgb) => {
        const [r, g, b] = rgb.map((v) => {
          const c = v / 255;
          return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const canvas = channels(getComputedStyle(document.body).backgroundColor);

      return Object.fromEntries(
        Object.entries(targets).map(([label, { selector, onOwnBackground }]) => {
          const style = getComputedStyle(document.querySelector(selector));
          const background = onOwnBackground ? channels(style.backgroundColor) : canvas;
          const opacity = Number(style.opacity);
          const text = channels(style.color).map((c, i) => c * opacity + background[i] * (1 - opacity));
          const [hi, lo] = [luminance(text), luminance(background)].sort((x, y) => y - x);
          return [label, (hi + 0.05) / (lo + 0.05)];
        })
      );
    }, CONTRAST_TARGETS);

    for (const [label, value] of Object.entries(results)) {
      check(value >= 4.5, `[contrast ${theme}] ${label} ${value.toFixed(2)}:1 >= 4.5:1`);
    }
    await context.close();
  }
}

async function checkSections(browser, baseUrl) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  await page.goto(baseUrl, { waitUntil: "networkidle" });

  const certs = await page.$$eval("#certifications a", (links) =>
    links.map((link) => ({
      href: link.href,
      focusable: link.tabIndex >= 0,
      hidden: Boolean(link.closest('[aria-hidden="true"]')),
    }))
  );
  const reachable = certs.filter((cert) => cert.focusable && !cert.hidden).map((cert) => cert.href);
  check(reachable.length === 17 && new Set(reachable).size === 17, `[certifications] 17 credentials, each focusable and announced once (${reachable.length})`);
  check(
    certs.filter((cert) => cert.hidden).every((cert) => !cert.focusable),
    "[certifications] marquee loop copy is hidden from assistive tech and the tab order"
  );
  // Card internals line up across each row, whatever each card's text length
  for (const [label, selector] of [["featured row", '#certifications ul[class*="grid"]'], ["continuous-learning row", '[class*="marqueeTrack"]']]) {
    const misaligned = await page.$eval(selector, (list) => {
      const cards = [...list.querySelectorAll(':scope > li:not([aria-hidden="true"]) a')].slice(0, 4);
      const parts = ['[class*="certTitle"]', '[class*="certMeta"]', '[class*="certSkills"]', '[class*="cardFooter"]'];
      return parts.filter((part) => {
        const tops = cards.map((card) => Math.round(card.querySelector(part).getBoundingClientRect().top));
        return Math.max(...tops) - Math.min(...tops) > 1;
      });
    });
    check(misaligned.length === 0, `[certifications] ${label}: titles, meta, skills and footers align across cards${misaligned.length ? ` (misaligned: ${misaligned.join(", ")})` : ""}`);

    const overflow = await page.$eval(selector, (list) => {
      const items = [...list.querySelectorAll(":scope > li")];
      return items.some((li) => {
        const card = li.querySelector("a");
        const top = card.querySelector('[class*="cardTop"]');
        return (
          card.getBoundingClientRect().width > li.getBoundingClientRect().width + 1 ||
          card.scrollWidth > card.clientWidth + 1 ||
          top.scrollWidth > top.clientWidth + 1
        );
      });
    });
    check(!overflow, `[certifications] ${label}: every card stays inside its column`);
  }

  const featuredMoves = await page.$eval('#certifications ul[class*="grid"]', (grid) => getComputedStyle(grid).animationName !== "none");
  check(!featuredMoves, "[certifications] featured row is static");
  check(
    await page.$eval('[class*="marqueeTrack"]', (track) => getComputedStyle(track).animationName !== "none"),
    "[certifications] continuous-learning row is animated"
  );

  const reducedContext = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  const reduced = await reducedContext.newPage();
  await reduced.goto(baseUrl, { waitUntil: "networkidle" });
  const reducedState = await reduced.$eval('[class*="marqueeTrack"]', (track) => ({
    animated: getComputedStyle(track).animationName !== "none",
    loopCopiesShown: [...track.querySelectorAll(':scope > li[aria-hidden="true"]')].some((li) => getComputedStyle(li).display !== "none"),
  }));
  check(!reducedState.animated && !reducedState.loopCopiesShown, "[certifications] reduced motion: row is static with no duplicate cards");
  await reducedContext.close();

  await page.locator("#projects").scrollIntoViewIfNeeded();
  const box = await page.locator('[class*="carouselTrack"]').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  const before = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(600);
  check(await page.evaluate(() => window.scrollY) - before > 150, "[carousel] vertical wheel over the carousel scrolls the page");

  await context.close();
}

async function checkWithoutJavaScript(browser, baseUrl) {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  for (const { path, dict } of PAGES) {
    await page.goto(new URL(path, baseUrl).href, { waitUntil: "load" });
    check(await page.isVisible("#hero h1"), `[no-js ${path}] hero heading is visible`);
    check(
      await page.$eval(`#hero img[src="${PORTRAIT}"]`, (img) => img.complete && img.naturalWidth > 0),
      `[no-js ${path}] portrait image loads`
    );
    check(
      (await page.textContent("#projects h2")).trim() === dict.projects.sectionTitle,
      `[no-js ${path}] engineering cases are present and localized`
    );
  }

  await context.close();
}

const server = await preview({ preview: { port: 4173, open: false }, logLevel: "warn" });
const baseUrl = server.resolvedUrls.local[0];
const browser = await chromium.launch();

try {
  await checkStaticHtml(baseUrl);
  await checkHydration(browser, baseUrl, { name: "en/light", expect: { theme: "light", lang: "en" } });
  await checkHydration(browser, baseUrl, { name: "en/dark", storage: { theme: "dark" }, expect: { theme: "dark", lang: "en" } });
  await checkHydration(browser, baseUrl, { name: "fr/light", path: "/fr/", expect: { theme: "light", lang: "fr" } });
  await checkHydration(browser, baseUrl, { name: "fr/dark", path: "/fr/", storage: { theme: "dark" }, expect: { theme: "dark", lang: "fr" } });
  await checkMobileHero(browser, baseUrl);
  await checkLanguageSwitch(browser, baseUrl);
  await checkCasePermalinks(browser, baseUrl);
  await checkScrollspy(browser, baseUrl);
  await checkContrast(browser, baseUrl);
  await checkSections(browser, baseUrl);
  await checkWithoutJavaScript(browser, baseUrl);
} finally {
  await browser.close();
  await server.close();
}

if (failures.length) {
  console.error(`\n${failures.length} check(s) failed.`);
  process.exit(1);
}
console.log("\nAll end-to-end checks passed.");

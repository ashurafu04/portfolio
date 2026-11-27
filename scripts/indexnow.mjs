import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { SITE_URL } from "../src/seo/site.js";

// Public ownership proof, served from the site root; not a private API token.
export const INDEXNOW_KEY = "187069eacd874c1e9cad5abadaed825d";
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
export const KEY_URL = `${SITE_URL}/${INDEXNOW_KEY}.txt`;

function canonicalUrl(value) {
  const url = new URL(value);
  if (url.origin !== SITE_URL || url.search || url.hash || url.username || url.password) {
    throw new Error(`IndexNow only accepts canonical page URLs on ${SITE_URL}: ${value}`);
  }
  return url.href;
}

export async function readSnapshot(publishDir) {
  const directory = path.resolve(publishDir);
  const key = await readFile(path.join(directory, `${INDEXNOW_KEY}.txt`), "utf8");
  if (key.trim() !== INDEXNOW_KEY) throw new Error("Published IndexNow ownership key is incorrect");
  const sitemap = await readFile(path.join(directory, "sitemap.xml"), "utf8");
  const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
  const urls = [...sitemap.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(([, loc]) =>
    canonicalUrl(loc.replace(/&(amp|lt|gt|quot|apos);/g, (_, entity) => entities[entity]))
  );
  if (urls.length === 0) throw new Error("Published sitemap contains no page URLs");
  const pages = {};
  for (const url of new Set(urls)) {
    const pathname = decodeURIComponent(new URL(url).pathname);
    const filename = path.resolve(directory, `.${pathname}${pathname.endsWith("/") ? "index.html" : ""}`);
    const relative = path.relative(directory, filename);
    if (relative.startsWith("..") || path.isAbsolute(relative)) throw new Error("Sitemap path escapes the publish directory");
    const html = await readFile(filename);
    pages[url] = createHash("sha256").update(html).digest("hex");
  }
  return { site: SITE_URL, pages };
}

export function changedUrls(previous, current) {
  const before = previous?.site === SITE_URL ? previous.pages : {};
  return [...new Set([...Object.keys(before ?? {}), ...Object.keys(current.pages)])]
    .filter((url) => before?.[url] !== current.pages[url])
    .map(canonicalUrl);
}

async function request(url, options, fetchImpl, wait) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    let waitMs = 1000 * 2 ** attempt;
    try {
      const response = await fetchImpl(url, { ...options, signal: AbortSignal.timeout(10000), redirect: "error" });
      const transient = response.status === 429 || response.status >= 500 || (options.method !== "POST" && response.status === 404);
      if (!transient || attempt === 2) return response;
      if (response.status === 429) {
        const header = response.headers.get("Retry-After");
        const seconds = Number(header);
        const retryMs = Number.isFinite(seconds) ? seconds * 1000 : Date.parse(header) - Date.now();
        // A long rate-limit window is retried on the next deploy, rather
        // than blocking this hook or retrying earlier than requested.
        if (retryMs > 10000) return response;
        if (Number.isFinite(retryMs)) waitMs = Math.max(waitMs, retryMs);
      }
      await response.body?.cancel();
    } catch (error) {
      if (attempt === 2) throw error;
    }
    await wait(waitMs);
  }
}

export async function submitUrls(urls, { fetchImpl = fetch, wait = delay } = {}) {
  const urlList = [...new Set(urls.map(canonicalUrl))];
  if (urlList.length === 0) return { submitted: 0 };
  if (urlList.length > 10000) throw new Error("IndexNow batch exceeds 10,000 URLs");

  // The production ownership file must be available before notifying engines.
  const verification = await request(KEY_URL, { cache: "no-store" }, fetchImpl, wait);
  if (verification.status !== 200 || (await verification.text()).trim() !== INDEXNOW_KEY) {
    throw new Error("Production IndexNow ownership file is unavailable or incorrect");
  }
  const response = await request(INDEXNOW_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(SITE_URL).host, key: INDEXNOW_KEY, keyLocation: KEY_URL, urlList }),
  }, fetchImpl, wait);
  const status = response.status;
  await response.body?.cancel();
  if (status !== 200 && status !== 202) throw new Error(`IndexNow submission failed: HTTP ${status}`);
  return { submitted: urlList.length, status };
}

// Explicit manual recovery command. Normal builds and tests never submit URLs.
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const snapshot = await readSnapshot(path.resolve("dist"));
    const urls = Object.keys(snapshot.pages);
    if (process.argv.includes("--dry-run")) {
      console.log(JSON.stringify({ endpoint: INDEXNOW_ENDPOINT, keyLocation: KEY_URL, urls }, null, 2));
    } else {
      const result = await submitUrls(urls);
      console.log(`[IndexNow] ${result.submitted} URLs received (HTTP ${result.status}); indexing is not guaranteed.`);
    }
  } catch (error) {
    console.error(`[IndexNow] ${error.message}`);
    process.exitCode = 1;
  }
}

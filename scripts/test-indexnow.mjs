import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { changedUrls, INDEXNOW_ENDPOINT, INDEXNOW_KEY, KEY_URL, readSnapshot, submitUrls } from "./indexnow.mjs";
import { onSuccess } from "../plugins/indexnow/index.js";

const SITE = "https://achrafmalki.dev";
const pages = [`${SITE}/`, `${SITE}/fr/`];
const noWait = async () => {};

async function fixture(t) {
  const directory = await mkdtemp(path.join(tmpdir(), "portfolio-indexnow-"));
  t.after(async () => {
    // Only delete this test's resolved, generated temporary directory.
    assert.equal(path.dirname(directory), path.resolve(tmpdir()));
    assert.ok(path.basename(directory).startsWith("portfolio-indexnow-"));
    await rm(directory, { recursive: true, force: true });
  });
  await mkdir(path.join(directory, "fr"));
  await Promise.all([
    writeFile(path.join(directory, `${INDEXNOW_KEY}.txt`), INDEXNOW_KEY),
    writeFile(path.join(directory, "sitemap.xml"), `<urlset>${pages.map((url) => `<url><loc>${url}</loc></url>`).join("")}</urlset>`),
    writeFile(path.join(directory, "index.html"), "<html lang='en'>English content</html>"),
    writeFile(path.join(directory, "fr/index.html"), "<html lang='fr'>Contenu français</html>"),
  ]);
  return directory;
}

test("committed ownership proof matches the submission key", async () => {
  const filename = fileURLToPath(new URL(`../public/${INDEXNOW_KEY}.txt`, import.meta.url));
  assert.equal((await readFile(filename, "utf8")).trim(), INDEXNOW_KEY);
});

test("snapshot tracks actual page changes and skips unchanged deployments", async (t) => {
  const directory = await fixture(t);
  const before = await readSnapshot(directory);
  assert.deepEqual(changedUrls(undefined, before), pages);
  assert.deepEqual(changedUrls(before, await readSnapshot(directory)), []);
  await writeFile(path.join(directory, "fr/index.html"), "Updated French biography");
  assert.deepEqual(changedUrls(before, await readSnapshot(directory)), [pages[1]]);
  assert.deepEqual(changedUrls(before, { site: SITE, pages: { [pages[0]]: before.pages[pages[0]] } }), [pages[1]]);
});

test("snapshot rejects missing ownership proof and foreign sitemap URLs", async (t) => {
  const directory = await fixture(t);
  await writeFile(path.join(directory, `${INDEXNOW_KEY}.txt`), "wrong-key");
  await assert.rejects(readSnapshot(directory), /ownership key/);
  await writeFile(path.join(directory, `${INDEXNOW_KEY}.txt`), INDEXNOW_KEY);
  await writeFile(path.join(directory, "sitemap.xml"), "<urlset><url><loc>https://other.example/</loc></url></urlset>");
  await assert.rejects(readSnapshot(directory), /canonical page URLs/);
});

for (const status of [200, 202]) {
  test(`verifies live ownership before submitting a deduplicated batch; accepts HTTP ${status}`, async () => {
    const calls = [];
    const fetchImpl = async (url, options) => {
      calls.push({ url, options });
      return new Response(url === KEY_URL ? INDEXNOW_KEY : "", { status: url === KEY_URL ? 200 : status });
    };
    assert.deepEqual(await submitUrls([...pages, pages[0]], { fetchImpl }), { submitted: 2, status });
    assert.deepEqual(calls.map(({ url }) => url), [KEY_URL, INDEXNOW_ENDPOINT]);
    assert.equal(calls[1].options.method, "POST");
    assert.deepEqual(JSON.parse(calls[1].options.body), {
      host: "achrafmalki.dev", key: INDEXNOW_KEY, keyLocation: KEY_URL, urlList: pages,
    });
  });
}

test("rejects fragments, query URLs, and other hosts before any network call", async () => {
  for (const url of [`${SITE}/#qodeep`, `${SITE}/?preview=1`, "https://other.example/"]) {
    await assert.rejects(submitUrls([url], { fetchImpl: () => assert.fail("No request expected") }), /canonical page URLs/);
  }
});

test("incorrect live ownership prevents URL submission", async () => {
  const calls = [];
  await assert.rejects(submitUrls(pages, {
    fetchImpl: async (url) => { calls.push(url); return new Response("wrong-key"); },
  }), /ownership file/);
  assert.deepEqual(calls, [KEY_URL]);
});

test("retries transient failures and surfaces permanent submission errors", async () => {
  const statuses = [503, 200];
  let posts = 0;
  const fetchImpl = async (url) => {
    if (url === KEY_URL) return new Response(INDEXNOW_KEY);
    posts += 1;
    return new Response("", { status: statuses.shift() });
  };
  assert.equal((await submitUrls(pages, { fetchImpl, wait: noWait })).status, 200);
  assert.equal(posts, 2);
  await assert.rejects(submitUrls(pages, {
    fetchImpl: async (url) => new Response(url === KEY_URL ? INDEXNOW_KEY : "", { status: url === KEY_URL ? 200 : 403 }),
  }), /HTTP 403/);
});

test("production hook skips local builds and all preview contexts", async () => {
  for (const [IS_LOCAL, CONTEXT] of [[true, "production"], [false, "deploy-preview"], [false, "branch-deploy"], [false, undefined]]) {
    await onSuccess({ constants: { IS_LOCAL }, utils: {} }, {
      env: { CONTEXT }, submit: () => assert.fail("No submission expected"),
    });
  }
});

test("rate limits respect Retry-After and defer long waits to a later deployment", async () => {
  const waits = [];
  let posts = 0;
  const fetchImpl = async (url) => {
    if (url === KEY_URL) return new Response(INDEXNOW_KEY);
    posts += 1;
    return posts === 1 ? new Response("", { status: 429, headers: { "Retry-After": "2" } }) : new Response("");
  };
  await submitUrls(pages, { fetchImpl, wait: async (ms) => { waits.push(ms); } });
  assert.deepEqual(waits, [2000]);
  await assert.rejects(submitUrls(pages, {
    fetchImpl: async (url) => url === KEY_URL ? new Response(INDEXNOW_KEY) : new Response("", { status: 429, headers: { "Retry-After": "60" } }),
    wait: () => assert.fail("Long rate limits must not block deployments"),
  }), /HTTP 429/);
});

test("production hook persists only acknowledged changes, skips repeats, and retries failures later", async (t) => {
  const directory = await fixture(t);
  const stateFile = path.join(directory, "state.json");
  let saves = 0;
  const event = {
    constants: { IS_LOCAL: false, PUBLISH_DIR: directory },
    utils: { cache: { restore: async () => {}, save: async () => { saves += 1; } } },
  };
  const options = { env: { CONTEXT: "production" }, stateFile };
  await onSuccess(event, { ...options, submit: async (urls) => {
    assert.deepEqual(urls, pages);
    return { submitted: urls.length, status: 202 };
  } });
  assert.equal(saves, 1);
  const acknowledged = await readFile(stateFile, "utf8");
  await onSuccess(event, { ...options, submit: () => assert.fail("Unchanged pages must not be submitted") });
  assert.equal(saves, 1);
  await writeFile(path.join(directory, "fr/index.html"), "A new French case study");
  await onSuccess(event, { ...options, submit: async () => { throw new Error("Endpoint unavailable"); } });
  assert.equal(await readFile(stateFile, "utf8"), acknowledged);
  assert.equal(saves, 1);
  await onSuccess(event, { ...options, submit: async (urls) => {
    assert.deepEqual(urls, [pages[1]]);
    return { submitted: 1, status: 200 };
  } });
  assert.equal(saves, 2);
});

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { changedUrls, readSnapshot, submitUrls } from "../../scripts/indexnow.mjs";

export async function onSuccess({ constants, utils }, {
  env = process.env,
  submit = submitUrls,
  stateFile = path.resolve(".netlify/indexnow-production.json"),
} = {}) {
  if (constants.IS_LOCAL || env.CONTEXT !== "production") {
    console.log("[IndexNow] Skipping local or non-production deployment.");
    return;
  }
  try {
    await utils.cache.restore(stateFile);
    let previous;
    try {
      previous = JSON.parse(await readFile(stateFile, "utf8"));
    } catch (error) {
      if (error.code !== "ENOENT" && !(error instanceof SyntaxError)) throw error;
    }
    const current = await readSnapshot(constants.PUBLISH_DIR);
    const urls = changedUrls(previous, current);
    if (urls.length === 0) {
      console.log("[IndexNow] No published page changes; nothing to submit.");
      return;
    }
    const result = await submit(urls);
    console.log(`[IndexNow] ${result.submitted} changed URLs received (HTTP ${result.status}); indexing is not guaranteed.`);
    await mkdir(path.dirname(stateFile), { recursive: true });
    await writeFile(stateFile, JSON.stringify(current), "utf8");
    await utils.cache.save(stateFile);
  } catch (error) {
    // Keep the live deployment successful; preserve the previous snapshot so
    // the next production deployment retries any unacknowledged changes.
    console.warn(`[IndexNow] ${error.message}. Changes will be retried on the next production deployment.`);
  }
}

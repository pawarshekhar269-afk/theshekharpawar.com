import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from "next/constants.js";
import { discoverPages } from "./scripts/sitemap-pages.mjs";

export default function config(phase) {
  if (phase === PHASE_PRODUCTION_BUILD || phase === PHASE_DEVELOPMENT_SERVER) {
    const file = "app/sitemap-pages.generated.json";
    const json = JSON.stringify(discoverPages("app"), null, 2) + "\n";
    if (!existsSync(file) || readFileSync(file, "utf8") !== json) writeFileSync(file, json);
  }
  return {};
}

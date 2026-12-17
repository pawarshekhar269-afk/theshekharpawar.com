import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const excluded = /^(?:api|admin|private|preview|drafts?|dashboard|login|account|auth|internal|editor|cms)$/i;
const noindex = /\brobots\s*:\s*(?:["'`][^"'`]*\bnoindex\b|\{[^{}]*\bindex\s*:\s*false\b)/i;

// Scan source at build time so deployed functions don't need the app source tree.
export function discoverPages(root) {
  const paths = new Set();
  function visit(dir, segments) {
    const entries = readdirSync(dir, {withFileTypes:true});
    if (entries.some(entry => entry.name === ".sitemap-ignore")) return;
    for (const entry of entries) {
      if (!entry.isFile() || !/^(page|layout)\.[jt]sx?$/.test(entry.name)) continue;
      if (noindex.test(readFileSync(join(dir,entry.name),"utf8"))) return;
    }
    if (entries.some(entry => entry.isFile() && /^page\.[jt]sx?$/.test(entry.name))) {
      paths.add("/" + segments.join("/"));
    }
    for (const entry of entries) {
      const name = entry.name;
      if (!entry.isDirectory() || /^[_.@]/.test(name) || name.includes("[") || /^\(\./.test(name)) continue;
      const group = /^\(.+\)$/.test(name);
      if (excluded.test(group ? name.slice(1,-1) : name)) continue;
      visit(join(dir,name), group ? segments : [...segments,encodeURIComponent(name)]);
    }
  }
  visit(root,[]);
  return [...paths].sort();
}

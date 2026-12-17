import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { discoverPages } from "./sitemap-pages.mjs";

test("public pages follow additions and removals and respect route boundaries", t => {
  const root = mkdtempSync(join(tmpdir(),"sitemap-test-"));
  t.after(() => rmSync(root,{recursive:true,force:true}));
  function add(path, content = "") {
    const file = join(root,path);
    mkdirSync(dirname(file),{recursive:true});
    writeFileSync(file,content);
  }
  for (const path of ["page.jsx","portfolio/page.jsx","portfolio/[slug]/page.jsx",
    "api/connect/route.js","_internal/page.ts","@panel/page.js","(.)modal/page.js",
    "admin/settings/page.jsx","(private)/team/page.js","hidden/page.jsx",
    "hidden/.sitemap-ignore","members/settings/page.jsx"]) add(path);
  add("members/layout.jsx","export const metadata = {robots: {index: false}}");
  add("unlisted/page.tsx",'export const metadata = {robots:"noindex, nofollow"}');
  assert.deepEqual(discoverPages(root),["/","/portfolio"]);
  add("(public)/about/page.tsx");
  add("ventures/erivize/page.js");
  assert.deepEqual(discoverPages(root),["/","/about","/portfolio","/ventures/erivize"]);
  rmSync(join(root,"(public)/about/page.tsx"));
  assert.deepEqual(discoverPages(root),["/","/portfolio","/ventures/erivize"]);
});

import { siteOrigin } from "./seo";
import { projects, projectHref } from "./projects";
import pages from "./sitemap-pages.generated.json";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const origin = await siteOrigin();
  const paths = new Set(pages);
  if (paths.has("/portfolio")) {
    for (const project of projects) paths.add(projectHref(project, false));
  }
  return Array.from(paths, path => ({url:origin + path}));
}

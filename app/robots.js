import { siteOrigin } from "./seo";

export const dynamic = "force-dynamic";

export default async function robots() {
  return {
    rules:{userAgent:"*", allow:"/"},
    sitemap:(await siteOrigin()) + "/sitemap.xml",
  };
}

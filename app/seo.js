import { headers } from "next/headers";

export async function siteOrigin() {
  const configured = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL &&
    "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL);
  if (configured) {
    const url = new URL(configured);
    if (!/^https?:$/.test(url.protocol)) throw Error("SITE_URL must be an HTTP or HTTPS URL");
    return url.origin;
  }
  const request = await headers();
  const host = request.get("host");
  if (!host || !/^(?:[a-z0-9.-]+|\[::1\])(?::\d+)?$/i.test(host)) throw Error("Set SITE_URL");
  const local = /^(localhost|127\.0\.0\.1|\[::1\])(:|$)/i.test(host);
  return new URL((local ? "http://" : "https://") + host).origin;
}

export async function pageMeta(path, title, description, editing = false) {
  const origin = await siteOrigin();
  const url = origin + path;
  const image = {url:origin + "/shekhar-anime.png", width:1254, height:1254,
    alt:"Illustration of Shekhar Pawar speaking at a lectern"};
  return {
    title, description,
    alternates:{canonical:url},
    ...((editing || process.env.VERCEL_ENV === "preview") && {robots:{index:false, follow:false}}),
    openGraph:{title, description, url, siteName:"Shekhar Pawar", locale:"en_IN",
      type:path === "/" ? "profile" : "website", images:[image]},
    twitter:{card:"summary_large_image", title, description, images:[image]},
  };
}

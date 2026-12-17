import Home from "./Home";
import { readHero } from "./hero-store";
import { pageMeta, siteOrigin } from "./seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({searchParams}) {
  return pageMeta("/", "Shekhar Pawar | Performance Marketer & Growth Consultant",
    "Meet Shekhar Pawar, a performance marketer, brand strategist and public speaker based in New Delhi, India. Explore his work in Meta Ads, Google Ads and e-commerce growth.",
    (await searchParams).edit === "1");
}

export default async function Page({searchParams}) {
  const content = await readHero();
  const origin = await siteOrigin();
  const person = {
    "@context":"https://schema.org",
    "@type":"Person",
    "@id":origin + "/#shekhar-pawar",
    name:"Shekhar Pawar", url:origin + "/",
    jobTitle:content.roles,
    knowsAbout:["Performance marketing", "Meta Ads", "Google Ads", "E-commerce growth", "Brand strategy"],
    workLocation:{"@type":"City", name:"New Delhi", containedInPlace:{"@type":"Country",name:"India"}},
    ...(content.portrait && !content.avatar && {image:new URL(content.portrait, origin).href}),
    ...(content.linkedin?.startsWith("https://") && {sameAs:[content.linkedin]}),
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(person).replace(/</g,"\\u003c")}} />
    <Home enabled={process.env.NODE_ENV === "development" || (await searchParams).edit === "1"} content={content} />
  </>;
}

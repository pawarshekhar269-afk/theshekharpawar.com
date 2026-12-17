import { pageMeta, siteOrigin } from "../../seo";
import { notFound } from "next/navigation";
import { readHero } from "../../hero-store";
import { projects, projectHref } from "../../projects";
import Project from "../../Project";

export const dynamic = "force-dynamic";

async function getProject(params) {
  const {slug}=await params;
  const project=projects.find(item=>item.slug===slug);
  if(!project)notFound();
  return project;
}

export async function generateMetadata({params}) {
  const project=await getProject(params);
  return pageMeta(projectHref(project, false), project.title + " Marketing | Shekhar Pawar", project.summary);
}

export default async function ProjectPage({params}) {
  const project=await getProject(params);
  const origin = await siteOrigin();
  const breadcrumbs = {
    "@context":"https://schema.org",
    "@type":"BreadcrumbList",
    itemListElement:[
      ["Home", "/"], ["Portfolio", "/portfolio"], [project.title, projectHref(project, false)],
    ].map(([name, path], i) => ({"@type":"ListItem", position:i+1, name, item:origin+path})),
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(breadcrumbs).replace(/</g,"\\u003c")}} />
    <Project key={project.slug} slug={project.slug} content={await readHero()}/>
  </>;
}

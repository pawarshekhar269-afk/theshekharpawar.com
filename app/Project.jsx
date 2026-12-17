"use client";

import { Header } from "./Header";
import { projects } from "./projects";

export function Artwork({project}) {
  const {title,tile}=project;
  const x=(tile%2)*627, y=Math.round(Math.floor(tile/2)*313.5);
  return <svg viewBox={`${x+2} ${y+2} 623 309`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={title}>
    <image href="/industry-covers.webp" width="1254" height="1254"/>
  </svg>;
}

export default function Project({content,slug,offline=false}) {
  const project=projects.find(item=>item.slug===slug);
  return <div className="portfolio-page">
    <Header content={content} portfolio offline={offline}/>
    <main className="project-detail">
      <a href={offline?"#portfolio":"/portfolio"}>← Back to portfolio</a>
      <div className="project-layout">
        <div>
          <p className="category-label">Portfolio</p>
          <h1>{project.title}</h1>
          <p>{project.summary}</p>
          {project.url && <a href={project.url}>View project ↗</a>}
        </div>
        <figure><Artwork project={project}/></figure>
      </div>
      {project.sections?.map(({title,text,image})=><section key={title}>
        <h2>{title}</h2><p>{text}</p>
        {image && <img src={image} alt={title}/>}
      </section>)}
    </main>
  </div>;
}

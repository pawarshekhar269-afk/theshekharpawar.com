"use client";

import { useEffect, useRef, useState } from "react";
import Connection from "./Connection";
import { Header } from "./Header";
import { projects, projectHref } from "./projects";
import { Artwork } from "./Project";

const wrap=(n,size)=>((n%size)+size)%size;
const duration=4500;

export default function Portfolio({content,offline=false}) {
  const [position,setPosition]=useState(0);
  const [paused,pause]=useState(false);
  const [ready,enable]=useState(false);
  const pointer=useRef(null);
  const swiped=useRef(false);
  const wheel=useRef({last:-Infinity,advanced:-Infinity,total:0,locked:false});
  const [interacting,setInteracting]=useState(false);

  useEffect(()=>{
    const preference=matchMedia("(prefers-reduced-motion: reduce)");
    const sync=()=>pause(preference.matches);
    sync();
    enable(true);
    preference.addEventListener("change",sync);
    return ()=>preference.removeEventListener("change",sync);
  },[]);

  function move(steps){
    setPosition(value=>value+steps);
  }
  useEffect(()=>{
    if(!ready||paused||interacting)return;
    const timer=setTimeout(()=>move(-1),duration);
    return ()=>clearTimeout(timer);
  },[position,ready,paused,interacting]);

  function scrollGallery(event) {
    if (event.ctrlKey || event.metaKey) return;
    const horizontal=Math.abs(event.deltaX)>Math.abs(event.deltaY);
    const delta=horizontal?event.deltaX:event.deltaY;
    const state=wheel.current;
    const now=performance.now();
    if(now-state.last>160 || now-state.advanced>600 && state.locked || delta*state.total<0){
      state.total=0;
      state.locked=false;
    }
    state.last=now;
    if(state.locked)return;
    state.total+=delta*(event.deltaMode===1?16:event.deltaMode===2?window.innerHeight:1);
    if(Math.abs(state.total)<35)return;
    state.locked=true;state.advanced=now;
    move(horizontal ? Math.sign(state.total) : -Math.sign(state.total));
  }
  return <>
  <div className="portfolio-page">
    <Header content={content} portfolio offline={offline}/>
    <main className="showcase" aria-label="Portfolio gallery">
      <p className="portfolio-tagline">Different industries. Different challenges. One pursuit of excellence.</p>
      <h1 className="projects-heading">Projects &amp; Performance</h1>
      <figure className="projects-gallery">
        <div className="stage" onWheel={scrollGallery}
          onPointerEnter={e=>{if(e.pointerType==="mouse")setInteracting(true)}}
          onPointerLeave={()=>setInteracting(false)}
          onKeyDown={e=>{
            if(e.key!=="ArrowLeft" && e.key!=="ArrowRight")return;
            e.preventDefault();
            const direction=e.key==="ArrowRight"?1:-1;
            e.currentTarget.querySelector('[data-slot="'+direction+'"]').focus({preventScroll:true});
            move(direction);
          }}
          onPointerDown={e=>{e.target.setPointerCapture(e.pointerId);pointer.current=e.clientX;swiped.current=false}}
          onPointerCancel={()=>{pointer.current=null}}
          onPointerUp={e=>{
            if(pointer.current===null)return;
            const distance=e.clientX-pointer.current;
            pointer.current=null;
            if(Math.abs(distance)>36){
              swiped.current=true;
              move(distance>0?-1:1);
            }
          }}>
          {projects.map((_,index)=>{
            const slot=index-Math.floor(projects.length/2);
            const i=wrap(position+slot,projects.length);
            return <a href={projectHref(projects[i],offline)} draggable={false} key={position+slot} className="showcase-card" data-slot={Math.max(-3, Math.min(3, slot))}
              tabIndex={slot===0?0:-1} aria-hidden={Math.abs(slot)>1}
              aria-label={"View project: "+projects[i].title}
              onClick={e=>{if(swiped.current && e.detail)e.preventDefault()}}>
              <Artwork project={projects[i]}/>
              <span className="cover-title">{projects[i].title}<span aria-hidden="true">↗</span></span>
            </a>;
          })}
        </div>
      </figure>
      <Expertise />
    </main>
  </div>
  <Connection />
  </>;
}

const expertise = [
  ["Performance Marketing", "Scaling businesses through data-driven Meta and Google Ads strategies."],
  ["Growth Strategy", "Identifying growth opportunities and building sustainable customer acquisition systems."],
  ["Consumer Psychology", "Understanding consumer behaviour to develop compelling marketing strategies."],
  ["Creative Strategy", "Transforming consumer insights into high-performing advertising creatives."],
  ["Marketing Analytics", "Turning complex campaign data into actionable business decisions."],
  ["Conversion Optimisation", "Improving customer journeys, acquisition efficiency and business profitability."],
];

function Expertise() {
  function wrapSwipe(event) {
    const rail = event.currentTarget;
    const span = rail.firstElementChild.getBoundingClientRect().width;
    if (rail.scrollLeft >= span * 1.5) rail.scrollLeft -= span;
    else if (rail.scrollLeft < span * .5) rail.scrollLeft += span;
  }

  return <section className="expertise" aria-labelledby="expertise-title">
    <p className="expertise-label">EXPERTISE &amp; EXECUTION</p>
    <h2 id="expertise-title">The Art of Scaling Businesses.</h2>
    <p className="expertise-intro">Combining data, consumer psychology and strategic execution to drive sustainable business growth.</p>
    <div className="expertise-rail" onScroll={wrapSwipe} tabIndex={0} role="region" aria-label="Expertise cards">
      {[0,1,2,3].map(copy => <ol key={copy} aria-hidden={copy !== 1}>
        {expertise.map(([title, description], i) => <li key={title}>
          <span aria-hidden="true">0{i+1}</span>
          <h3>{title}</h3>
          <p>{description}</p>
        </li>)}
      </ol>)}
    </div>
  </section>;
}

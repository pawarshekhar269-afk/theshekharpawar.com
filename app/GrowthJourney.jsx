"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./journey.css";

const stops = ["Brand Awareness", "Audience Engagement", "Customer Acquisition",
  "Conversion Optimisation", "Revenue Growth", "Business Scaling"];

// The server already reserves the stage. Only replace its poster on a matching reload.
const prepareJourney = `(() => {
  const section = document.currentScript?.closest(".journey");
  if (!section) return;
  if (matchMedia("(prefers-reduced-motion: reduce), (max-height: 510px)").matches ||
      navigator.connection?.saveData || navigator.hardwareConcurrency <= 2 || navigator.deviceMemory <= 2) {
    section.classList.remove("travelling","preparing");
    return;
  }
  try {
    if (performance.getEntriesByType("navigation")[0]?.type !== "reload") return;
    const frame = JSON.parse(sessionStorage.getItem("metro-frame-v3"));
    if (!frame || frame.width !== innerWidth) return;
    if (frame.inside) { section.classList.add("inside"); return; }
    if (!/^data:image\\/(webp|png);base64,[a-zA-Z0-9+/=]+$/.test(frame.image)) return;
    section.style.setProperty("--metro-frame", 'url("' + frame.image + '")');
    frame.boards.forEach((value,i) => section.style.setProperty("--board-"+i,value));
    section.classList.add("restoring");
  } catch {}
})();`;

const smooth = (from,to,value) => {
  const t=Math.max(0,Math.min(1,(value-from)/(to-from)));
  return t*t*(3-2*t);
};

export default function GrowthJourney({children}) {
  const root = useRef(null);
  useEffect(() => {
    const section = root.current;
    const stage = section.querySelector(".journey-stage");
    const mobile = matchMedia("(max-width: 760px)");
    const panel = stage.parentElement;
    const cabin = section.querySelector(".cabin");
    const board = section.querySelector("ol");
    const motion = matchMedia("(prefers-reduced-motion: reduce), (max-height: 510px)");
    let disposed = false, scene, tween, resize, pending=false, activeIndex=-1;
    const labels=Array.from(board.children);
    let saveFrame;
    function clearPreview() {
      section.classList.remove("preparing","restoring");
      section.style.removeProperty("--metro-frame");
      labels.forEach((_,i)=>section.style.removeProperty("--board-"+i));
    }
    function reset() {
      if(saveFrame) window.removeEventListener("pagehide",saveFrame);
      clearPreview();
      resize?.disconnect();
      tween?.scrollTrigger?.kill();
      tween?.kill();
      scene?.dispose();
      scene = null;
      activeIndex=-1;
      section.classList.remove("travelling","inside");
      panel.removeAttribute("style");
      cabin.removeAttribute("style");

      for (const stop of board.children) {
        stop.style.removeProperty("transform");
        stop.removeAttribute("aria-current");
      }
    }
    async function start() {
      if (scene || pending) return;
      if (motion.matches || navigator.connection?.saveData || navigator.hardwareConcurrency <= 2 ||
        navigator.deviceMemory <= 2) return reset();
      pending=true;
      try {
        const logo = new Image();
        logo.src = "/erivize-logo.png";
        const [{createMetro}, artwork] = await Promise.all([
          import("./metro"), logo.decode().then(()=>logo).catch(()=>null)
        ]);
        if (disposed || motion.matches || scene) return;
        scene = createMetro(stage, reset, stops.length, artwork);
        gsap.registerPlugin(ScrollTrigger);
        section.classList.add("travelling");
        const state = { progress: 0 };
        let split, stageWidth, stageHeight, inset, lastArrival;
        function measure(){
          stageWidth=stage.clientWidth;
          stageHeight=stage.clientHeight;
          const start=mobile.matches ? stage.offsetTop+stageHeight*.72-innerHeight : 0;
          const distance=section.offsetHeight-innerHeight-start;
          split=Math.max(.05,1-panel.offsetHeight*1.55/distance);
          inset=stage.offsetTop;
          panel.style.setProperty("--inset",inset+"px");
        }
        measure();
        function draw() {
          if (!scene) return;
          const progress=Math.min(1,state.progress/split);
          const arrival=Math.max(0,(state.progress-split)/(1-split));
          const zoom=smooth(.055,.56,arrival);
          if(arrival!==lastArrival){
            panel.style.setProperty("--depart",smooth(.04,.21,arrival));
            panel.style.setProperty("--enter",smooth(.26,.52,arrival));
            cabin.style.setProperty("--travel",smooth(.30,1,arrival));
            cabin.style.setProperty("--read",smooth(.50,.76,arrival));
            section.classList.toggle("inside",arrival>=.70);
            lastArrival=arrival;
          }
          // Stop rendering the exterior once the cabin covers it.
          if(arrival>=.52) return;
          const {index,anchors} = scene.render(progress, mobile.matches, stageWidth, stageHeight,zoom,inset);
          if(arrival>=.21) return;
          anchors.forEach(([x,y,tilt],i)=>{
            const stop=labels[i];
            stop.style.transform=`translate3d(${x*stageWidth/100}px,${-y*stageHeight/100}px,0) translateX(-50%) rotate(${tilt}rad)`;
            if(index!==activeIndex)stop.setAttribute("aria-current",i===index?"step":"false");
          });
          activeIndex=index;
        }
        resize = new ResizeObserver(()=>{
          measure();
          draw();
        });
        resize.observe(stage);
        // The final 155svh moves from the last station through the window.
        tween = gsap.to(state, {progress:1, ease:"none", onUpdate:draw,
          scrollTrigger:{trigger:section,
            start:()=>mobile.matches ? "top+=" + (stage.offsetTop + stage.clientHeight * .72) + " bottom" : "top top",
            end:"bottom bottom",
            scrub:.25, onRefresh:measure}});
        // Start at the browser's restored position instead of scrubbing from zero.
        tween.scrollTrigger.refresh();
        tween.progress(tween.scrollTrigger.progress);
        draw();
        clearPreview();
        saveFrame = () => {
          try {
            if(lastArrival>=.52){
              sessionStorage.setItem("metro-frame-v3",JSON.stringify({width:innerWidth,inside:true}));
              return;
            }
            const rect=stage.getBoundingClientRect();
            if(rect.bottom<=0 || rect.top>=innerHeight) {
              sessionStorage.removeItem("metro-frame-v3");
              return;
            }
            // WebGL discards its drawing buffer after compositing.
            draw();
            const image=stage.querySelector("canvas").toDataURL("image/webp",.95);
            sessionStorage.setItem("metro-frame-v3",JSON.stringify({
              width:innerWidth,image,boards:labels.map(stop=>stop.style.transform)
            }));
          } catch { /* Storage can be unavailable in private browsing. */ }
        };
        window.addEventListener("pagehide",saveFrame);
      } catch (error) {
        reset();
        console.warn("Using static growth journey", error);
      } finally {pending=false;}
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) start();
    }, {rootMargin:"120% 0px"});
    observer.observe(section);
    const change = () => motion.matches ? reset() : start();
    motion.addEventListener("change", change);
    return () => {
      disposed = true;
      observer.disconnect();
      motion.removeEventListener("change", change);
      if(scene) reset();
    };
  }, []);
  return <section id="growth-journey" className="journey travelling preparing" ref={root} aria-labelledby="journey-title" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{__html:prepareJourney}} />
      <div className="journey-panel">
        <header>
          <p className="section-divider">THE SCIENCE OF SCALING</p>
          <h2 id="journey-title">The Next Stop?<br /><em>Growth.</em></h2>
          <p>Six stages of performance marketing, from brand awareness to business growth.</p>
        </header>
        <div className="journey-stage">
          <ol>{stops.map((stop,i)=><li key={stop} style={{"--preview":`var(--board-${i})`}}><span aria-hidden="true" />{stop}</li>)}</ol>
          <blockquote className="journey-quote">The Journey Shapes Everything.</blockquote>
        </div>
        {children}
      </div>
      <span id="journal" aria-hidden="true" />
  </section>;
}

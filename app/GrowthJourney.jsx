"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./journey.css";

const stops = ["Brand Awareness", "Audience Engagement", "Customer Acquisition",
  "Conversion Optimisation", "Revenue Growth", "Business Scaling"];

export default function GrowthJourney() {
  const root = useRef(null);
  useEffect(() => {
    const section = root.current;
    const stage = section.querySelector(".journey-stage");
    const mobile = matchMedia("(max-width: 760px)");
    const board = section.querySelector("ol");
    const panel = stage.parentElement;
    const motion = matchMedia("(prefers-reduced-motion: reduce), (max-height: 510px)");
    let disposed = false, scene, tween, resize, pending=false, activeIndex=-1;
    const labels=Array.from(board.children);
    function reset() {
      resize?.disconnect();
      tween?.scrollTrigger?.kill();
      tween?.kill();
      scene?.dispose();
      scene = null;
      activeIndex=-1;
      section.classList.remove("travelling");

      for (const stop of board.children) {
        stop.removeAttribute("style");
        stop.removeAttribute("aria-current");
      }
    }
    async function start() {
      if (motion.matches || navigator.connection?.saveData || navigator.hardwareConcurrency <= 2 ||
        navigator.deviceMemory <= 2 || scene || pending) return;
      pending=true;
      try {
        const { createMetro } = await import("./metro");
        if (disposed || motion.matches || scene) return;
        scene = createMetro(stage, reset, stops.length);
        gsap.registerPlugin(ScrollTrigger);
        section.classList.add("travelling");
        const state = { progress: 0 };
        const positions=labels.map(()=>[null,null]);
        function draw() {
          if (!scene) return;
          const {index,anchors} = scene.render(state.progress);
          anchors.forEach(([x,y],i)=>{
            const stop=labels[i];
            if(positions[i][0]!==x || positions[i][1]!==y){
              positions[i][0]=x;
              positions[i][1]=y;
              stop.style.transform="translate3d("+x*stageWidth/100+"px,"+(-y*stageHeight/100)+"px,0) translateX(-50%)";
            }
            if(index!==activeIndex)stop.setAttribute("aria-current",i===index?"step":"false");
          });
          activeIndex=index;
        }
        let stageWidth=stage.clientWidth,stageHeight=stage.clientHeight;
        resize = new ResizeObserver(()=>{
          stageWidth=stage.clientWidth;
          stageHeight=stage.clientHeight;
          positions.forEach(pair=>pair[0]=null);
          draw();
        });
        resize.observe(stage);
        tween = gsap.to(state, {progress:1, ease:"none", onUpdate:draw,
          scrollTrigger:{trigger:section,
            start:()=>{
              if (!mobile.matches) return "top top";
              // Wait for the opening train and track to clear the viewport edge.
              const extra = parseFloat(getComputedStyle(stage,"::before").height) || 0;
              const frameHeight = stage.clientHeight - extra;
              const reveal = panel.offsetHeight - stage.clientHeight + .76 * frameHeight;
              // Hold Brand Awareness longer while reserving travel for the other stops.
              const hold = Math.min(80, (panel.offsetHeight - reveal) * .35);
              return "top+=" + Math.ceil(reveal + hold) + " bottom";
            },
            end:"bottom bottom",scrub:1.05}});
        draw();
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
      reset();
    };
  }, []);
  return <section className="journey" ref={root} aria-labelledby="journey-title">
      <div className="journey-panel">
        <header>
          <p className="section-divider">THE SCIENCE OF SCALING</p>
          <h2 id="journey-title">The Next Stop?<br /><em>Growth.</em></h2>
          <p>Every milestone is a step towards something bigger.</p>
        </header>
        <div className="journey-stage">
          <ol>{stops.map((stop,i)=><li key={stop}><span aria-hidden="true" />{stop}</li>)}</ol>
        </div>
      </div>
  </section>;
}

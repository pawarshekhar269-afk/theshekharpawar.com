"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import Link from "next/link";

import { useEditor, Inline, Controls } from "./Editor";
import { Artwork } from "./Project";
import { projects, projectHref } from "./projects";
import GrowthJourney from "./GrowthJourney";
import Testimonials from "./Testimonials";
import defaults from "./defaults.json";

import { Header } from "./Header";
import { formatStat } from "./metrics";

const Avatar = lazy(() => import("./Avatar"));

function HeroTitle({editor,roles}) {
  const [typed, setTyped] = useState(roles[0]);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let timer;
    function start() {
      clearTimeout(timer);
      if (motion.matches) {
        setTyped(roles[0]);
        return;
      }
      let role = 0, length = roles[0].length, erasing = true;
      function tick() {
        const word = roles[role];
        length += erasing ? -1 : 1;
        setTyped(word.slice(0, length));
        let delay = erasing ? 38 : 78;
        if (length === word.length) {
          erasing = true;
          delay = 1700;
        } else if (!length) {
          role = (role + 1) % roles.length;
          erasing = false;
          delay = 260;
        }
        timer = setTimeout(tick, delay);
      }
      setTyped(roles[0]);
      timer = setTimeout(tick, 2200);
    }
    start();
    motion.addEventListener("change", start);
    return () => {
      clearTimeout(timer);
      motion.removeEventListener("change", start);
    };
  }, [roles]);

  return <h1>
    <Inline name="heading" editor={editor}/>
    <span className="sr-only"> — {roles.join(", ")}</span>
    <em data-field="roles" aria-hidden="true" style={{fontSize:Math.min(9.2,185/Math.max(...roles.map(r=>r.length)))+"cqw"}}>{typed}</em>
  </h1>;
}

function Counter({ target, index, format }) {
  const ref = useRef(null);
  const label = formatStat(target, format);

  useEffect(() => {
    const element = ref.current;
    // Never rewind a total the browser already painted during a reload.
    if (!element.closest(".hero-intro")) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const count = { value: 0 };
      const render = () => {
        element.textContent = formatStat(Math.floor(count.value), format);
      };
      render();
      element.dataset.counting = "";
      const tween = gsap.to(count, {
        value: target, paused: true, duration: target === 1 ? .55 : 2.2,
        delay: index * .12, ease: "power2.out", onUpdate: render,
      });
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          tween.play();
        }
      }, { threshold: .35 });
      observer.observe(element);
      return () => {
        observer.disconnect();
        element.textContent = label;
        delete element.dataset.counting;
      };
    });
    return () => media.revert();
  }, [target, index, label, format]);

  return <><strong className="sr-only">{label}</strong>
    <output aria-hidden="true" className="tabular-nums" ref={ref} data-start={formatStat(0,format)}>{label}</output></>;
}

export default function Hero({content:initial,enabled=false,offline=false}) {
  const editor=useEditor(initial,enabled,offline);
  const {content,editing}=editor;
  const {portrait, stats, roles} = content;
  const [real, setReal] = useState(false);
  const anime = !content.avatar && portrait === defaults.portrait;
  const root = useRef(null);

  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const glow=gsap.to(".glow", { xPercent: -74, duration: 8, ease: "sine.inOut", repeat: -1, yoyo: true });
      const orbit=gsap.to(".orbit", { rotate: 360, duration: 32, ease: "none", repeat: -1 });
      const move = gsap.quickTo(".halo", "x", {duration: .9, ease:"power3.out"});
      const track = e => move((e.clientX / window.innerWidth - .5) * Math.min(80, window.innerWidth * .05));
      const visibility=new IntersectionObserver(([entry])=>{
        glow.paused(!entry.isIntersecting);
        orbit.paused(!entry.isIntersecting);
        if(entry.isIntersecting) window.addEventListener("pointermove",track);
        else window.removeEventListener("pointermove",track);
      });
      visibility.observe(root.current.querySelector(".hero"));
      return () => {visibility.disconnect();window.removeEventListener("pointermove",track)};
    }, root);
    return () => media.revert();
  }, []);

  return <main ref={root} className="text-white">
    <Controls editor={editor}/>
    <div id="home" data-editing={editing} onClickCapture={editor.pick} className="hero relative isolate overflow-hidden" suppressHydrationWarning>
    <script dangerouslySetInnerHTML={{__html:`(() => {
      const hero = document.currentScript?.parentElement;
      if (!hero || performance.getEntriesByType("navigation")[0]?.type !== "navigate") return;
      hero.classList.add("hero-intro");
      // Reveal the server totals even if the animation bundle fails to load.
      setTimeout(() => hero.classList.remove("hero-intro"), 4000);
    })()`}} />
    <div className="glow absolute -z-20" />
    <div data-field="portrait" className={anime ? "art speaker-art pointer-events-none" : "art pointer-events-none"}>
      <div className="halo">
        {anime && <div className="speaker-frame" data-real={real}>
          <img fetchPriority="high" src={portrait} aria-hidden={real} alt={content.alt} width="1254" height="1254" />
          <svg viewBox="42 287 536 536" role="img" aria-hidden={!real} aria-label="Shekhar Pawar speaking at a lectern">
            <image href="/shekhars-talk.webp" width="720" height="1280" />
          </svg>
        </div>}
        <div className="orbit" />
      </div>
      {anime && <button type="button" className="portrait-switch" onClick={()=>setReal(v=>!v)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 8h17l-4-4M21 16H4l4 4"/>
        </svg>
        {real ? "The Illustrated Me" : "The Human Behind"}
      </button>}
      {content.avatar ? <Suspense fallback={null}><Avatar /></Suspense> : anime ? null : portrait ? <img fetchPriority="high" src={portrait} alt={content.alt} width="1254" height="1254" /> : editing ? <span className="absolute inset-0 grid place-items-center">+ Add photo</span> : null}
    </div>
    <Header content={content} offline={offline}/>
    <section className="copy">
      <blockquote className="motto"><Inline editor={editor} name="intro"/></blockquote>
      <HeroTitle editor={editor} roles={roles} />
      <p className="description text-white/80"><Inline editor={editor} name="description"/></p>
      <a data-field="button" className="cta inline-flex items-center rounded-full bg-white text-black group" href={content.url || undefined} aria-disabled={!content.url && !editing}>
        {content.button}
        <span className="grid place-items-center rounded-full bg-orange-600 text-white group-hover:bg-orange-700 transition-colors">↗</span>
      </a>
    </section>
    <ol className="stats relative grid grid-cols-2 lg:grid-cols-4 border-t-2 border-white/20">
      {stats.map(([value,label,format],i) => <li key={i} data-field={"stat"+i}>
        <div className="flex items-center gap-[.95vw] font-semibold"><span className="rounded-full border grid place-items-center font-normal">0{i+1}</span>{editing ? formatStat(value,format) : <Counter target={value} index={i} format={format} />}</div>
        <p>{label}</p>
      </li>)}
    </ol>
    </div>
    <Testimonials />
    <BeyondNumbers offline={offline} />
    <GrowthJourney>
      <section className="cabin" aria-labelledby="story-title">
        <div className="cabin-view" aria-hidden="true" />
        <picture aria-hidden="true">
          <source media="(orientation:portrait)" srcSet="/journal-portrait.webp" />
          <img className="cabin-frame" src="/journal-cabin.webp" alt="" decoding="async" />
        </picture>
        <div className="cabin-copy">
          <p className="section-divider"><span>A Few Pages From an Unfinished Story</span></p>
          <h2 id="story-title" className="journal-title">THE JOURNAL <em>BEYOND BUSINESS</em></h2>
          <p className="journal-intro">Beyond business and milestones, there's a world of ideas, experiences, books and perspectives worth exploring.</p>
          <Link className="work-link" href="/journal">Read My Journal <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
    </GrowthJourney>
  </main>;
}

function BeyondNumbers({offline}) {
  return <section className="beyond" aria-labelledby="beyond-title">
    <p className="reviews-divider">BEYOND THE NUMBERS</p>
    <h2 id="beyond-title"><span>Beyond the Talk,</span>{" "}<span><em>Witness the Walk.</em></span></h2>
    <p className="beyond-copy">Behind every campaign is a strategy. Behind every result is a story. Explore the work, decisions and experiences that have shaped this journey.</p>
    <ul><li>Performance</li><li>Strategy</li><li>Global Experience</li></ul>
    <WorkCarousel offline={offline} />
    <a className="work-link" href={offline ? "#portfolio" : "/portfolio"}>A Little More About the Work <span aria-hidden="true">↗</span></a>
  </section>;
}

function WorkCarousel({offline}) {
  const rail = useRef(null);
  useEffect(() => {
    let resumeAfter = 0;
    const node = rail.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const hover = matchMedia("(hover: hover)");
    let visible = false, pressed = false, frame, last, span, position, written;

    function tick(now) {
      const elapsed = Math.min(now - last, 50);
      last = now;
      const current = node.scrollLeft;
      // Follow native swipe momentum before resuming.
      if (current !== written) {
        resumeAfter = now + 1500;
        written = position = current;
      }
      if (span && now >= resumeAfter) {
        position = (position + elapsed * 0.032) % span;
        node.scrollLeft = position;
        written = node.scrollLeft;
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (!visible || reduced.matches || pressed || document.hidden ||
          (hover.matches && node.matches(":hover")) || node.querySelector(":focus-visible")) return;
      written = position = node.scrollLeft;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
    function hold() { pressed = true; sync(); }
    function release() {
      if (!pressed) return;
      pressed = false;
      resumeAfter = performance.now() + 1500;
      sync();
    }
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const size = new ResizeObserver(() => {
      const first = node.firstElementChild;
      span = node.children[projects.length].getBoundingClientRect().left -
        first.getBoundingClientRect().left;
      sync();
    });
    view.observe(node);
    size.observe(node);
    size.observe(node.firstElementChild);
    const events = [
      [node,"pointerdown",hold], [window,"pointerup",release], [window,"pointercancel",release],
      [node,"pointerenter",sync], [node,"pointerleave",sync],
      [node,"focusin",sync], [node,"focusout",sync],
      [document,"visibilitychange",sync], [reduced,"change",sync]
    ];
    for (const [target,type,handler] of events) target.addEventListener(type,handler);
    return () => {
      cancelAnimationFrame(frame);
      view.disconnect();
      size.disconnect();
      for (const [target,type,handler] of events) target.removeEventListener(type,handler);
    };
  }, []);

  return <div className="work-carousel" role="region" aria-label="Portfolio projects">
    <div className="work-rail" ref={rail}>
      {[0,1].flatMap(copy=>projects.map(project=><a className="work-card" key={copy + project.slug}
        aria-hidden={copy === 1} tabIndex={copy ? -1 : 0}
        href={projectHref(project,offline)} aria-label={project.title}>
        <Artwork project={project}/>
        <span className="cover-title">{project.title}<span aria-hidden="true">↗</span></span>
      </a>))}
    </div>
  </div>;
}

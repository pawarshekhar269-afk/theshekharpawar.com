import { useEffect, useRef, useState } from "react";
import { whatsappReviews as messages } from "./reviews";
import { pose } from "./message-motion";

const clamp = x => Math.min(1, Math.max(0,x));
const blend = x => x*x*(3-2*x);

export default function ClientMessages() {
  const section = useRef(null);
  const stage = useRef(null);
  const dialog = useRef(null);
  const [selected, select] = useState(0);
  const [active, activate] = useState(0);
  const reader = useRef(null);

  useEffect(() => {
    const root = section.current;
    const box = stage.current;
    const cards = Array.from(box.children);
    const reduced = matchMedia("(prefers-reduced-motion: reduce), (max-height: 460px)");
    let frame, position, target, lastTime, visible = false;
    const last = messages.length-1;
    const scenes = messages.map((_,index) => {
      if (!last) return [[0,0,0,1.4,1,0]];
      const scene = Math.round(9*index/Math.max(last,1));
      return cards.map((_,i) => pose(scene,i,cards.length,index));
    });

    function paint(time) {
      frame = 0;
      const elapsed = Math.min(32, time - (lastTime ?? time - 16));
      lastTime = time;
      if (position == null || Math.abs(target-position)<.001) position = target;
      else position += (target-position)*(1-Math.exp(-elapsed/105));
      const from = Math.floor(position);
      const to = Math.min(from+1,last);
      const mix = blend(clamp((position-from-.18)/.64));
      const current = Math.round(position);
      activate(current);
      const edge = Math.min(position, last-position);
      const center = 1 - blend(clamp(edge / .25));
      root.style.setProperty("--center",center);
      root.style.setProperty("--index",position);
      root.style.setProperty("--stack",last ? blend(clamp((position-last+.82)/.64)) : 0);
      root.style.setProperty("--show",blend(clamp((edge-.25)/.14)));
      cards.forEach((card,i) => {
        card.tabIndex = i===current ? 0 : -1;
        const a = scenes[from][i], b = scenes[to][i];
        const [x,y,r,s,opacity,turn] = a.map((v,j)=>v+(b[j]-v)*mix);
        card.style.transform = `translate3d(${x*250}%,${y*200}%,0) rotate(${r}deg) rotateY(${turn}deg) scale(${s})`;
        card.style.opacity = opacity;
        card.style.pointerEvents = opacity>.4 ? "auto" : "none";
        card.style.zIndex = cards.length - Math.abs(current-i);
      });
      if (position!==target) frame = requestAnimationFrame(paint);
      else lastTime = undefined;
    }

    function sync() {
      if (!visible || reduced.matches) return;
      const rect = root.getBoundingClientRect();
      target = clamp(-rect.top/Math.max(1,rect.height-root.firstElementChild.offsetHeight))*last;
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      position = undefined;
      cards.forEach(card=>{card.removeAttribute("style");card.tabIndex=0});
      sync();
    }
    const observer = new IntersectionObserver(([entry])=>{
      visible = entry.isIntersecting;
      if (visible) sync();
      else {cancelAnimationFrame(frame);frame=0;position=undefined}
    });
    observer.observe(root);
    window.addEventListener("scroll",sync,{passive:true});
    window.addEventListener("resize",sync);
    reduced.addEventListener("change",reset);
    return ()=>{
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll",sync);
      window.removeEventListener("resize",sync);
      reduced.removeEventListener("change",reset);
    };
  },[]);

  function moveTo(index, behavior) {
    const list = reader.current;
    list.scrollTo({top:list.children[index].offsetTop, behavior});
  }

  function open(index) {
    select(index);
    dialog.current.showModal();
    moveTo(index, "instant");
  }

  function step(direction) {
    moveTo((selected + direction + messages.length) % messages.length,
      matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth");
  }

  function trackReview(event) {
    const list = event.currentTarget;
    const middle = list.scrollTop + list.clientHeight / 2;
    const index = Array.from(list.children).findIndex(item => item.offsetTop + item.offsetHeight > middle);
    if (index >= 0) select(index);
  }

  return <section className="messages" data-single={messages.length===1} aria-labelledby="messages-title" ref={section}>
    <div className="messages-pin">
      <div className="messages-head">
        <p className="expertise-label">WORDS FROM MY CLIENTS</p>
        <h2 id="messages-title">In their <em>own words.</em></h2>
      </div>
      <div className="messages-scene">
        <div className="messages-labels" aria-hidden="true">
          {messages.map(([label],i)=><span key={i} data-active={active===i}>{label}</span>)}
        </div>
        <div className="messages-window">
          <div className="messages-stage" ref={stage}>
            {messages.map(([label,text,job,niche],i)=>
              <button key={i} type="button" className="message-tile" onClick={()=>open(i)} aria-label={"Read review: "+label}>
                <span><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5 18a9 9 0 1 1 4 2l-6 1zM8 10h8M8 14h5"/></svg>{String(i+1).padStart(2,"0")}</span>
                <q>{text}</q>
                <small>{job}<span>{niche}</span></small>
              </button>)}
          </div>
        </div>
      </div>
      <button type="button" className="messages-read" onClick={()=>open(active)}>See What They Say ↗</button>
    </div>
    <dialog ref={dialog} aria-label="Words from my clients" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}
      onKeyDown={e=>{if(e.key==="ArrowRight")step(1);if(e.key==="ArrowLeft")step(-1)}}>
      <div className="message-content">
        <button className="message-close" aria-label="Close review" onClick={()=>dialog.current.close()}>×</button>
        <div className="message-reader" ref={reader} tabIndex={0} onScroll={trackReview}
          role="region" aria-label="Scroll to browse reviews">
          {messages.map(([topic,quote,role,industry],i)=>
            <article key={i}>
              <h3>{topic}</h3>
              <blockquote>“{quote}”</blockquote>
              <strong>{role}</strong><p>{industry}</p>
            </article>
          )}
        </div>
        <div className="message-nav"><button aria-label="Previous review" onClick={()=>step(-1)}>←</button>
          <span aria-live="polite">{selected+1} / {messages.length}</span>
          <button aria-label="Next review" onClick={()=>step(1)}>→</button></div>
      </div>
    </dialog>
  </section>;
}

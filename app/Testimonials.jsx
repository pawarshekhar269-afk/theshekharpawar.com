import { useEffect, useRef } from "react";
import { gsap } from "gsap";

import { reviews } from "./reviews";

const speed = 1.4;

export default function Testimonials() {
  const deck = useRef(null);

  useEffect(() => {
    const root = deck.current;
    const cards = Array.from(root.children);
    const mobile = matchMedia("(max-width: 760px)");
    const autoplaySpeed = () => 1.1 * speed * (mobile.matches ? 1.5 : 1);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let index = 0, visible = false, timer, animation, pointer;
    let wheelTimer, wheelDirection = 0, wheelLocked = false, wheelOffset = 0;
    const motion = {offset:0};
    const count = cards.length;
    const wrap = i => (i + count) % count;
    let layers = "";

    // Reverse the same path for Previous so the lower card rises to the front.
    function paint() {
      const backwards = motion.offset < 0;
      const progress = backwards ? 1 + motion.offset : motion.offset;
      const returning = progress > .5;
      const base = backwards ? wrap(index - 1) : index;
      const current = cards[base];
      const next = cards[wrap(base + 1)];
      const order = [base,returning].join("/");
      if (layers !== order) {
        layers = order;
        cards.forEach(card => {
          card.style.opacity = card === current || card === next ? "1" : "0";
          card.style.willChange = card === current || card === next ? "transform" : "auto";
        });
        current.style.zIndex = returning ? 1 : 2;
        next.style.zIndex = returning ? 2 : 1;
      }
      // The card slows to zero horizontal speed exactly where the layers swap.
      const travel = Math.sin(Math.PI * progress);
      const phase = Math.min(1, progress * 2);
      const lift = phase * phase * (3 - 2 * phase);
      const angle = returning ? -3 : 1.5;
      current.style.transform = `translate3d(${-112*travel}%,${backwards ? 14*travel : 0}%,0) rotate(${angle+(4-angle)*travel}deg) scale(${returning ? .98+.02*travel : 1})`;
      next.style.transform = `translate3d(0,0,0) rotate(${-3+4.5*lift}deg) scale(${.98+.02*lift})`;
    }

    function schedule() {
      clearTimeout(timer);
      if (visible && !reduced.matches && !pointer && !wheelDirection && !root.matches(":focus-visible")) {
        timer = setTimeout(() => settle(1,true), mobile.matches ? 3000 : 10500 / autoplaySpeed());
      }
    }

    function settle(target, automatic = false) {
      animation?.kill();
      clearTimeout(timer);
      const finish = () => {
        index = wrap(index + target);
        motion.offset = 0;
        paint();
      };
      const distance = Math.abs(target-motion.offset);
      if (reduced.matches || !distance) finish();
      else {
        animation = gsap.to(motion, {
          offset:target,
          duration:automatic ? 1.8 / autoplaySpeed() : (target ? 1.05 * Math.sqrt(distance) : .36) / speed,
          ease:target ? "sine.inOut" : "power2.out",
          onUpdate:paint, onComplete:finish,
        });
      }
      schedule();
    }

    function drag(offset) {
      if (reduced.matches) return;
      animation?.kill();
      const limit = Math.max(.49, Math.abs(motion.offset));
      animation = gsap.to(motion, {
        offset:Math.max(-limit, Math.min(limit, offset)),
        duration:.12 / speed, ease:"power2.out", onUpdate:paint,
      });
    }

    function wheel(event) {
      if (pointer || event.ctrlKey || event.metaKey) return;
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      if (!horizontal && !event.shiftKey) return;
      const delta = horizontal ? event.deltaX : event.deltaY;
      if (!delta) return;
      if (event.cancelable) event.preventDefault();
      const sign = Math.sign(delta);
      if (sign !== wheelDirection) {
        wheelLocked = false;
        wheelOffset = 0;
      }
      wheelDirection = sign;
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => {
        wheelDirection = 0;
        if (!wheelLocked) settle(Math.round(motion.offset));
        else schedule();
      }, 150);
      if (wheelLocked) return;
      clearTimeout(timer);
      const unit = event.deltaMode === 2 ? root.clientWidth : event.deltaMode === 1 ? 16 : 1;
      wheelOffset += delta * unit / root.clientWidth;
      if (Math.abs(wheelOffset) < .12) {
        drag(wheelOffset / 3.5);
      } else {
        wheelLocked = true;
        settle(sign);
      }
    }

    function release(event) {
      if (!pointer || pointer.id !== event.pointerId) return;
      const dx = pointer.x - event.clientX;
      const dy = pointer.y - event.clientY;
      const swipe = event.type === "pointerup" && Math.abs(dx) > Math.max(30, Math.abs(dy));
      const dragged = pointer.start !== undefined;
      pointer = null;
      if (!dragged && !swipe) {
        if (animation?.paused()) animation.resume();
        return schedule();
      }
      settle(swipe ? Math.sign(dx) : Math.round(motion.offset));
    }

    const events = {
      pointerup:release, pointercancel:release, lostpointercapture:release,
      pointerdown(event) {
        if (!event.isPrimary || event.button !== 0) return;
        clearTimeout(wheelTimer);
        wheelDirection = 0;
        root.setPointerCapture(event.pointerId);
        if (mobile.matches && animation?.isActive()) animation.pause();
        pointer = {id:event.pointerId, x:event.clientX, y:event.clientY, width:root.clientWidth};
        clearTimeout(timer);
      },
      pointermove(event) {
        if (!pointer || pointer.id !== event.pointerId) return;
        const dx = pointer.x - event.clientX;
        if (pointer.start === undefined) {
          if (Math.abs(dx) <= Math.max(5,Math.abs(pointer.y-event.clientY))) return;
          animation?.kill();
          pointer.start = motion.offset;
        }
        drag(pointer.start + dx/(3.5 * pointer.width));
      },
      keydown(event) {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          settle(event.key === "ArrowRight" ? 1 : -1);
        }
      },
      focus:schedule, blur:schedule,
    };
    paint();
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .15;
      schedule();
    }, {threshold:.15});
    observer.observe(root);
    root.addEventListener("wheel",wheel,{passive:false});
    Object.entries(events).forEach(([name,fn]) => root.addEventListener(name,fn));
    reduced.addEventListener("change",schedule);
    return () => {
      observer.disconnect();
      root.removeEventListener("wheel",wheel);
      clearTimeout(timer);
      clearTimeout(wheelTimer);
      animation?.kill();
      reduced.removeEventListener("change",schedule);
      Object.entries(events).forEach(([name,fn]) => root.removeEventListener(name,fn));
    };
  }, []);

  return <section className="reviews" aria-labelledby="reviews-title">
    <p className="reviews-divider">BUILT ON TRUST &amp; RELATIONSHIPS</p>
    <div className="reviews-intro">
      <span className="reviews-industries">10+ Industries Served</span>
      <h2 id="reviews-title">The People Behind <em>the Journey</em></h2>
      <p>A few words from the people I've had the privilege of working, learning and growing with.</p>
    </div>
    <div className="review-deck" ref={deck} role="group" tabIndex={0}
      aria-label="Testimonials. Swipe or use the left and right arrow keys to browse.">
      {reviews.map(([title,quote,designation,industry],i) =>
        <article className="review-card" key={title}>
          <img src="/shekhars-logo.webp" alt="" width="34" height="34" draggable={false} />
          <h3>{String(i+1).padStart(2,"0")} — {title}</h3>
          <blockquote>{quote}</blockquote>
          <p className="review-designation">{designation}</p>
          <p className="review-industry">{industry}</p>
        </article>
      )}
    </div>
  </section>;
}

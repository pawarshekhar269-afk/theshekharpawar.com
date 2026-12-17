"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function PageScroll() {
  const pathname = usePathname();
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, target = 0, position = 0, last = 0, applied = 0, velocity = 0;

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      velocity = 0;
    }

    function tick(now) {
      // Yield immediately to browser navigation, scrollbars and other inputs.
      if (Math.abs(window.scrollY - applied) > 1) return stop();
      const elapsed = Math.min(64, Math.max(1, now - last));
      last = now;
      // Critically damped motion preserves momentum between wheel events.
      const rate = 1 / 54;
      const decay = Math.exp(-rate * elapsed);
      const offset = position - target;
      const change = (velocity + rate * offset) * elapsed;
      position = target + (offset + change) * decay;
      velocity = (velocity - rate * change) * decay;
      const done = Math.abs(target - position) < .5;
      window.scrollTo({top: done ? target : position, behavior: "instant"});
      applied = window.scrollY;
      frame = done ? 0 : requestAnimationFrame(tick);
    }

    function wheel(event) {
      if (event.defaultPrevented || !event.cancelable || reduced.matches ||
          event.ctrlKey || event.metaKey || event.shiftKey || !event.deltaY ||
          Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      const page = document.scrollingElement;
      if (!page || document.querySelector("dialog[open]")) return;
      for (const el of event.composedPath()) {
        if (el === document.body) break;
        if (!(el instanceof HTMLElement)) continue;
        if (el.isContentEditable || el.matches("input,textarea,select")) return;
        if (el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY)) return;
      }
      const max = page.scrollHeight - page.clientHeight;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? page.clientHeight : 1;
      const delta = event.deltaY * unit * .85;
      if (!frame || Math.abs(window.scrollY - applied) > 1) {
        stop();
        target = position = applied = window.scrollY;
        last = performance.now();
      }
      if ((target - position) * delta < 0) {
        target = position;
        velocity = 0;
      }
      target = Math.max(0, Math.min(max, target + delta));
      if (target === position) return stop();
      event.preventDefault();
      if (!frame) frame = requestAnimationFrame(tick);
    }

    const interrupts = ["pointerdown", "touchstart", "keydown", "blur", "pagehide"];
    window.addEventListener("wheel", wheel, {passive:false});
    interrupts.forEach(type => window.addEventListener(type, stop, {passive:true}));
    reduced.addEventListener("change", stop);
    return () => {
      stop();
      window.removeEventListener("wheel", wheel);
      interrupts.forEach(type => window.removeEventListener(type, stop));
      reduced.removeEventListener("change", stop);
    };
  }, [pathname]);
  return null;
}

"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, SplitText);
}

export { gsap, ScrollTrigger, SplitText };

export function scrollToSection(id: string) {
  gsap.to(window, {
    duration: 1.5,
    scrollTo: { y: `#${id}`, autoKill: true },
    ease: "power3.inOut",
  });
}

type Flags = Window & { __safariReady?: boolean; __safariIntro?: boolean };

/** Run a callback once the preloader has finished (or immediately if it already has). */
export function onIntro(cb: () => void) {
  if ((window as Flags).__safariIntro) {
    cb();
    return () => {};
  }
  window.addEventListener("safari:intro", cb, { once: true });
  return () => window.removeEventListener("safari:intro", cb);
}

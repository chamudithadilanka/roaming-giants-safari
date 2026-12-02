"use client";

import { useEffect } from "react";
import { gsap, ScrollTrigger, SplitText } from "@/lib/gsap";

/**
 * Wires up declarative scroll animations:
 *  [data-reveal]  fade + rise in
 *  [data-stagger] children fade + rise in one after another
 *  [data-split]   heading words slide up from a mask
 *  [data-count]   number counts up
 * plus the scene dimming overlay.
 */
export default function ScrollAnimations() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const splits: SplitText[] = [];

    const ctx = gsap.context(() => {
      // darken the 3D scene once we leave the hero
      gsap.fromTo(
        "#scene-dim",
        { opacity: 0 },
        { opacity: 0.55, ease: "none", scrollTrigger: { trigger: "#about", start: "top bottom", end: "top 30%", scrub: true } },
      );

      if (reduce) return;

      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 50,
          opacity: 0,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%" },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((el) => {
        gsap.from(el.children, {
          y: 70,
          opacity: 0,
          duration: 1,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 85%" },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
        const split = new SplitText(el, { type: "words,lines", mask: "lines" });
        splits.push(split);
        gsap.from(split.lines, {
          yPercent: 110,
          duration: 1.1,
          stagger: 0.12,
          ease: "power4.out",
          scrollTrigger: { trigger: el, start: "top 85%" },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const end = Number(el.dataset.count);
        const decimals = Number(el.dataset.decimals ?? 0);
        const suffix = el.dataset.suffix ?? "";
        const obj = { v: 0 };
        gsap.to(obj, {
          v: end,
          duration: 2.2,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 90%" },
          onUpdate: () => {
            el.textContent = `${obj.v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`;
          },
        });
      });
    });

    // triggers created by other components (e.g. navbar) must be measured after the gallery pin
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    // fonts & late layout shifts change positions — re-measure
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      splits.forEach((s) => s.revert());
      ctx.revert();
    };
  }, []);

  return null;
}

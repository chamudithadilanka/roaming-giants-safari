"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { ElephantLogo } from "./ui/Brand";

type Flags = Window & { __safariReady?: boolean; __safariIntro?: boolean };

export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    document.documentElement.style.overflow = "hidden";
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    const counter = { v: 0 };
    const ctx = gsap.context(() => {
      // draw the logo strokes
      el.querySelectorAll<SVGPathElement>("[data-draw]").forEach((p) => {
        const len = p.getTotalLength();
        gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut" });
      });
      gsap.from("[data-pre-title]", { opacity: 0, y: 20, duration: 1, delay: 0.4, ease: "power3.out" });
      // fake progress up to 85% until the scene reports ready
      gsap.to(counter, { v: 85, duration: 2.2, ease: "power1.out", onUpdate: () => setPct(Math.round(counter.v)) });
    }, el);

    const start = performance.now();
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      const wait = Math.max(0, 1600 - (performance.now() - start));
      gsap
        .timeline({ delay: wait / 1000 })
        .to(counter, { v: 100, duration: 0.5, ease: "power2.out", onUpdate: () => setPct(Math.round(counter.v)) })
        .to("[data-pre-inner]", { opacity: 0, y: -30, duration: 0.5, ease: "power2.in" }, "+=0.1")
        .add(() => {
          (window as Flags).__safariIntro = true;
          window.dispatchEvent(new Event("safari:intro"));
          document.documentElement.style.overflow = "";
        })
        .to(el, { clipPath: "inset(0 0 100% 0)", duration: 1.1, ease: "power4.inOut" }, "<")
        .add(() => setDone(true));
    };

    if ((window as Flags).__safariReady) finish();
    else window.addEventListener("safari:ready", finish, { once: true });
    const fallback = window.setTimeout(finish, 6000);

    return () => {
      ctx.revert();
      window.removeEventListener("safari:ready", finish);
      window.clearTimeout(fallback);
      document.documentElement.style.overflow = "";
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] grid place-items-center bg-jungle-950"
      style={{ clipPath: "inset(0 0 0% 0)" }}
      role="status"
      aria-label="Loading"
    >
      <div data-pre-inner className="flex flex-col items-center gap-6 px-6 text-center">
        <ElephantLogo drawable className="h-28 w-28 md:h-36 md:w-36" />
        <div data-pre-title>
          <p className="font-script text-4xl md:text-5xl">
            Roaming <span className="text-gold-gradient">Giants</span>
          </p>
          <p className="section-eyebrow mt-2 text-xs font-semibold text-sand/70">SAFARI · SRI LANKA</p>
        </div>
        <div className="w-56">
          <div className="h-[3px] overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-gold to-sunset" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-3 text-xs tracking-[0.3em] text-sand/60 tabular-nums">{pct}%</p>
        </div>
      </div>
    </div>
  );
}

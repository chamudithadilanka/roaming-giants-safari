"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X, Expand } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { gallery } from "@/lib/site";
import SectionHeading from "../ui/SectionHeading";
import { ElephantSilhouette } from "../ui/Brand";

/**
 * Photo slot: shows the photo from /public/images if it exists,
 * otherwise a sunset gradient with an elephant silhouette.
 */
function Photo({ index, className = "" }: { index: number; className?: string }) {
  const g = gallery[index];
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: `linear-gradient(160deg, ${g.tone[0]} 0%, ${g.tone[1]} 85%)` }}>
      <div className="absolute left-[64%] top-[22%] h-[18%] aspect-square -translate-x-1/2 rounded-full bg-[#fff3c4] opacity-80 shadow-[0_0_80px_30px_rgba(255,220,150,0.45)]" />
      <ElephantSilhouette className="absolute bottom-[25%] left-1/2 w-[68%] max-w-[460px] -translate-x-1/2 text-[#1a0f08]" />
      <div className="absolute inset-x-0 bottom-0 h-[26%] bg-[#1a0f08]" />
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${g.src})` }} />
    </div>
  );
}

export default function Gallery() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const lightbox = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<number | null>(null);

  // horizontal scroll on desktop (pinned), native swipe on mobile
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const t = track.current!;
      const distance = () => t.scrollWidth - window.innerWidth + 64;
      const tween = gsap.to(t, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
      // slight parallax inside each card
      t.querySelectorAll<HTMLElement>("[data-parallax]").forEach((img) => {
        gsap.fromTo(
          img,
          { xPercent: -8 },
          {
            xPercent: 8,
            ease: "none",
            scrollTrigger: { trigger: img.parentElement, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
          },
        );
      });
    });
    return () => mm.revert();
  }, []);

  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + gallery.length) % gallery.length)), []);

  useEffect(() => {
    if (open === null) return;
    const lb = lightbox.current;
    gsap.fromTo(lb, { opacity: 0 }, { opacity: 1, duration: 0.35 });
    gsap.fromTo(lb?.querySelector("[data-lb-img]") ?? null, { scale: 0.9, y: 30 }, { scale: 1, y: 0, duration: 0.5, ease: "power3.out" });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, step]);

  return (
    <section ref={section} id="gallery" className="relative overflow-hidden py-24 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:py-0">
      <div className="mx-auto mb-12 w-full max-w-7xl px-5 md:px-8 lg:mb-10">
        <SectionHeading
          align="left"
          eyebrow="Photo Gallery"
          title={
            <>
              Moments from the <span className="font-script font-normal text-gold-gradient">wild</span>
            </>
          }
        />
      </div>

      <div
        ref={track}
        className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 md:px-8 lg:w-max lg:snap-none lg:overflow-visible lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]"
      >
        {gallery.map((g, i) => (
          <button
            key={g.src}
            onClick={() => setOpen(i)}
            className={`group relative shrink-0 snap-center overflow-hidden rounded-[1.75rem] text-left ring-1 ring-white/10 transition-shadow hover:ring-gold/50 ${
              i % 3 === 1 ? "h-[52vh] w-[72vw] sm:w-[46vw] lg:mt-12 lg:h-[50vh] lg:w-[34vw]" : "h-[52vh] w-[72vw] sm:w-[40vw] lg:h-[58vh] lg:w-[26vw]"
            }`}
            aria-label={`Open photo: ${g.title}`}
          >
            <div data-parallax className="absolute -inset-x-[10%] inset-y-0">
              <Photo index={i} className="h-full w-full transition-transform duration-700 group-hover:scale-105" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
              <div>
                <p className="text-xs font-semibold text-gold tabular-nums">0{i + 1}</p>
                <p className="text-lg font-bold text-ivory">{g.title}</p>
              </div>
              <span className="grid h-10 w-10 place-items-center rounded-full bg-white/15 opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
                <Expand className="h-4 w-4" />
              </span>
            </div>
          </button>
        ))}
        <div className="flex h-[52vh] w-[60vw] shrink-0 flex-col items-start justify-center gap-4 sm:w-[30vw] lg:h-[58vh] lg:w-[22vw]">
          <p className="font-script text-4xl text-ivory">Your story is next…</p>
          <p className="text-sm text-ivory/60">Tag us on Instagram and your photo could be featured here.</p>
        </div>
      </div>

      {open !== null && (
        <div
          ref={lightbox}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={gallery[open].title}
          onClick={() => setOpen(null)}
        >
          <div data-lb-img className="relative w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <Photo index={open} className="aspect-[3/2] w-full rounded-3xl" />
            <p className="mt-4 text-center text-lg font-semibold text-ivory">
              {gallery[open].title} <span className="text-ivory/40">· {open + 1}/{gallery.length}</span>
            </p>
            <button onClick={() => step(-1)} className="glass absolute left-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full" aria-label="Previous photo">
              <ChevronLeft />
            </button>
            <button onClick={() => step(1)} className="glass absolute right-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full" aria-label="Next photo">
              <ChevronRight />
            </button>
          </div>
          <button onClick={() => setOpen(null)} className="glass absolute right-5 top-5 grid h-12 w-12 place-items-center rounded-full" aria-label="Close">
            <X />
          </button>
        </div>
      )}
    </section>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, Binoculars, CalendarCheck, Camera } from "lucide-react";
import { gsap, SplitText, scrollToSection, onIntro } from "@/lib/gsap";

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let split: SplitText | undefined;

    const ctx = gsap.context(() => {
      gsap.set("[data-hero-fade]", { autoAlpha: 0, y: 30 });
      gsap.set("[data-hero-title]", { autoAlpha: 0 });
      gsap.set("[data-hero-line]", { scaleX: 0 });

      // scroll-out parallax for the whole hero block
      gsap.to("[data-hero-content]", {
        yPercent: -30,
        opacity: 0,
        scale: 0.94,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom 20%", scrub: true },
      });
      gsap.to("[data-scroll-cue]", {
        opacity: 0,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "15% top", scrub: true },
      });
    }, el);

    const off = onIntro(() => {
      ctx.add(() => {
        split = new SplitText("[data-hero-title] [data-word]", { type: "chars" });
        // background-clip text doesn't survive transformed children, so apply the gradient per letter
        const gold = el.querySelector("[data-gold]");
        gold?.querySelectorAll("div").forEach((c) => c.classList.add("text-gold-gradient"));
        gold?.classList.remove("text-gold-gradient");
        gsap
          .timeline({ delay: 0.9 })
          .set("[data-hero-title]", { autoAlpha: 1 })
          .from(split.chars, {
            yPercent: 120,
            rotate: 12,
            opacity: 0,
            stagger: 0.045,
            duration: 1.1,
            ease: "back.out(1.6)",
          })
          .to("[data-hero-line]", { scaleX: 1, duration: 0.9, ease: "power3.out" }, "-=0.6")
          .to("[data-hero-fade]", { autoAlpha: 1, y: 0, stagger: 0.12, duration: 0.9, ease: "power3.out" }, "-=0.6");
      });
    });

    return () => {
      off();
      split?.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section ref={root} id="home" className="relative flex min-h-[100svh] items-center justify-center overflow-hidden pt-24 pb-28">
      {/* soft vignette behind the text for legibility */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_42%,rgba(5,13,6,0.55),transparent_70%)]" />

      <div data-hero-content className="relative mx-auto w-full max-w-6xl px-5 text-center">
        <p data-hero-fade className="section-eyebrow mb-5 text-[11px] font-semibold text-gold-soft md:text-xs">
          ✦ SRI LANKA&apos;S ELEPHANT SAFARI EXPERTS ✦
        </p>

        <h1 data-hero-title className="font-script leading-[0.95] drop-shadow-[0_6px_25px_rgba(0,0,0,0.55)]">
          <span className="block overflow-hidden pb-2 text-[clamp(3.6rem,11vw,9.5rem)]">
            <span data-word className="inline-block text-ivory">
              Roaming
            </span>{" "}
            <span data-word data-gold className="text-gold-gradient inline-block">
              Giants
            </span>
          </span>
        </h1>

        <div className="mt-2 flex items-center justify-center gap-4 md:gap-6">
          <span data-hero-line className="h-[3px] w-12 origin-right rounded-full bg-gradient-to-l from-gold to-transparent md:w-28" />
          <span data-hero-fade className="text-2xl font-extrabold tracking-[0.55em] text-ivory md:text-4xl">
            SAFARI
          </span>
          <span data-hero-line className="h-[3px] w-12 origin-left rounded-full bg-gradient-to-r from-gold to-transparent md:w-28" />
        </div>

        <p data-hero-fade className="mt-5 font-script text-xl text-ivory/95 drop-shadow md:text-3xl">
          Discover the Wild. <span className="text-gold-soft">Experience the Giants.</span>
        </p>

        <p data-hero-fade className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-ivory/80 md:text-base">
          Ride open-top jeeps into Minneriya &amp; Kaudulla and witness <em className="text-gold-soft not-italic">The Gathering</em> —
          hundreds of wild Asian elephants under a golden Sri Lankan sky.
        </p>

        <div data-hero-fade className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            onClick={() => scrollToSection("booking")}
            className="btn-gold group inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold transition-transform hover:scale-105"
          >
            Book Your Safari
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
          <button
            onClick={() => scrollToSection("packages")}
            className="glass rounded-full px-7 py-3.5 text-sm font-semibold text-ivory transition-colors hover:border-gold/50 hover:text-gold"
          >
            Explore Packages
          </button>
        </div>

        <ul data-hero-fade className="mt-8 flex flex-wrap items-center justify-center gap-2.5 text-xs font-semibold md:text-sm">
          {[
            { label: "Safari Tours", icon: Binoculars, id: "packages" },
            { label: "Online Booking", icon: CalendarCheck, id: "booking" },
            { label: "Photo Gallery", icon: Camera, id: "gallery" },
          ].map(({ label, icon: Icon, id }) => (
            <li key={label}>
              <button
                onClick={() => scrollToSection(id)}
                className="inline-flex items-center gap-2 rounded-full border border-leaf/25 bg-jungle-900/70 px-4 py-2 text-leaf backdrop-blur transition-colors hover:border-leaf/60 hover:bg-jungle-800"
              >
                <Icon className="h-4 w-4" /> {label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <button
        data-scroll-cue
        onClick={() => scrollToSection("about")}
        className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-[10px] font-semibold tracking-[0.3em] text-ivory/70"
        aria-label="Scroll to explore"
      >
        <span className="relative h-9 w-5 rounded-full border-2 border-ivory/60">
          <span className="absolute left-1/2 top-1.5 h-2 w-1 -translate-x-1/2 animate-bounce rounded-full bg-gold" />
        </span>
        SCROLL
      </button>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-jungle-950/70 to-transparent" />
    </section>
  );
}

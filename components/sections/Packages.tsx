"use client";

import { useEffect, useRef } from "react";
import { Check, Clock, MapPin, ArrowRight } from "lucide-react";
import { gsap, scrollToSection } from "@/lib/gsap";
import { packages } from "@/lib/site";
import SectionHeading from "../ui/SectionHeading";

export default function Packages() {
  const grid = useRef<HTMLDivElement>(null);

  // 3D tilt that follows the cursor
  useEffect(() => {
    const cards = grid.current?.querySelectorAll<HTMLElement>("[data-tilt]");
    if (!cards || window.matchMedia("(hover: none)").matches) return;
    const cleanups: (() => void)[] = [];
    cards.forEach((card) => {
      const rx = gsap.quickTo(card, "rotationX", { duration: 0.6, ease: "power3.out" });
      const ry = gsap.quickTo(card, "rotationY", { duration: 0.6, ease: "power3.out" });
      const glare = card.querySelector<HTMLElement>("[data-glare]");
      const move = (e: PointerEvent) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        rx(-py * 12);
        ry(px * 12);
        if (glare) glare.style.background = `radial-gradient(circle at ${(px + 0.5) * 100}% ${(py + 0.5) * 100}%, rgba(255,214,120,0.18), transparent 55%)`;
      };
      const leave = () => {
        rx(0);
        ry(0);
        if (glare) glare.style.background = "transparent";
      };
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerleave", leave);
      cleanups.push(() => {
        card.removeEventListener("pointermove", move);
        card.removeEventListener("pointerleave", leave);
      });
    });
    return () => cleanups.forEach((c) => c());
  }, []);

  const book = (id: string) => {
    window.dispatchEvent(new CustomEvent("safari:select-package", { detail: id }));
    scrollToSection("booking");
  };

  return (
    <section id="packages" className="relative py-28 md:py-40">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          eyebrow="Safari Packages"
          title={
            <>
              Choose your <span className="font-script font-normal text-gold-gradient">adventure</span>
            </>
          }
        >
          From misty sunrise drives to the legendary Gathering at sunset, every package includes a private jeep, an expert tracker, hotel
          pickup and bottled water.
        </SectionHeading>

        <div ref={grid} data-stagger className="mt-16 grid gap-6 [perspective:1200px] md:grid-cols-2 xl:grid-cols-4">
          {packages.map((p) => (
            <article
              key={p.id}
              data-tilt
              className="glass relative flex flex-col overflow-hidden rounded-[2rem] p-7 [transform-style:preserve-3d]"
              style={{ boxShadow: `0 30px 60px -35px ${p.accent}88` }}
            >
              <div data-glare className="pointer-events-none absolute inset-0 transition-[background] duration-300" />
              <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full opacity-25 blur-3xl" style={{ background: p.accent }} />

              <div className="mb-3 h-6 [transform:translateZ(45px)]">
                {p.badge && (
                  <span className="btn-gold inline-block rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider">{p.badge}</span>
                )}
              </div>

              <div className="[transform:translateZ(40px)]">
                <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-leaf">
                  <MapPin className="h-3.5 w-3.5" /> {p.park}
                </p>
                <h3 className="text-2xl font-extrabold leading-tight text-ivory">{p.name}</h3>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-ivory/60">
                  <Clock className="h-3.5 w-3.5" /> {p.duration} · {p.time}
                </p>
              </div>

              <div className="my-7 flex items-end gap-1 [transform:translateZ(60px)]">
                <span className="text-sm font-semibold text-ivory/60">$</span>
                <span className="text-5xl font-black leading-none" style={{ color: p.accent }}>
                  {p.price}
                </span>
                <span className="mb-1 text-xs text-ivory/55">/ jeep · up to 6</span>
              </div>

              <ul className="mb-8 space-y-3 text-sm text-ivory/80 [transform:translateZ(30px)]">
                {p.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full" style={{ background: `${p.accent}26`, color: p.accent }}>
                      <Check className="h-3 w-3" />
                    </span>
                    {h}
                  </li>
                ))}
              </ul>

              <button
                onClick={() => book(p.id)}
                className="group mt-auto inline-flex items-center justify-center gap-2 rounded-full border border-gold/40 px-5 py-3 text-sm font-bold text-gold transition-all hover:bg-gold hover:text-jungle-950 [transform:translateZ(50px)]"
              >
                Book this safari
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </article>
          ))}
        </div>

        <p data-reveal className="mt-10 text-center text-xs text-ivory/50">
          Prices are per jeep (max 6 guests). National park entrance tickets are paid separately at the gate.
        </p>
      </div>
    </section>
  );
}

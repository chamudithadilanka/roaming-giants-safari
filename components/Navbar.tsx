"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X, Phone } from "lucide-react";
import { gsap, ScrollTrigger, scrollToSection, onIntro } from "@/lib/gsap";
import { navLinks, site } from "@/lib/site";
import { ElephantLogo } from "./ui/Brand";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const navRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // each link is active from its section's top until the next section's top
    // (endTrigger keeps this correct across the pinned gallery's extra scroll distance)
    // the last section is short, so it activates earlier (it may never reach the 45% line)
    const startAt = (i: number) => (i === navLinks.length - 1 ? "top 75%" : "top 45%");
    const triggers = navLinks.map(({ id }, i) =>
      ScrollTrigger.create({
        trigger: `#${id}`,
        start: startAt(i),
        endTrigger: navLinks[i + 1] ? `#${navLinks[i + 1].id}` : "body",
        end: navLinks[i + 1] ? startAt(i + 1) : "bottom bottom",
        refreshPriority: -1, // measure after the pinned gallery adds its spacing
        onToggle: (self) => self.isActive && setActive(id),
      }),
    );

    gsap.set(navRef.current, { yPercent: -120 });
    const off = onIntro(() => gsap.to(navRef.current, { yPercent: 0, duration: 1, delay: 0.6, ease: "power3.out" }));

    return () => {
      window.removeEventListener("scroll", onScroll);
      triggers.forEach((t) => t.kill());
      off();
    };
  }, []);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    if (open) {
      gsap.set(menu, { display: "flex" });
      gsap.fromTo(menu, { clipPath: "circle(0% at 100% 0%)" }, { clipPath: "circle(150% at 100% 0%)", duration: 0.7, ease: "power3.inOut" });
      gsap.fromTo(menu.querySelectorAll("[data-mlink]"), { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, delay: 0.25, duration: 0.5, ease: "power3.out" });
    } else {
      gsap.to(menu, { clipPath: "circle(0% at 100% 0%)", duration: 0.5, ease: "power3.inOut", onComplete: () => void gsap.set(menu, { display: "none" }) });
    }
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    scrollToSection(id);
  };

  return (
    <>
      <header
        ref={navRef}
        className={`fixed inset-x-0 top-0 z-50 transition-[background,padding,box-shadow] duration-500 ${
          scrolled ? "bg-jungle-950/75 py-3 shadow-[0_10px_40px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl" : "py-5"
        }`}
      >
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 md:px-8" aria-label="Main">
          <button onClick={() => go("home")} className="group flex items-center gap-3" aria-label="Roaming Giants Safari — home">
            <ElephantLogo className="h-11 w-11 transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110" />
            <span className="leading-none">
              <span className="block font-script text-xl md:text-2xl">
                Roaming <span className="text-gold-gradient">Giants</span>
              </span>
              <span className="section-eyebrow block text-[9px] font-semibold text-sand/70">SAFARI · SRI LANKA</span>
            </span>
          </button>

          <ul className="hidden items-center gap-1 lg:flex">
            {navLinks.map(({ id, label }) => (
              <li key={id}>
                <button
                  onClick={() => go(id)}
                  className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    active === id ? "text-gold" : "text-ivory/80 hover:text-ivory"
                  }`}
                >
                  {label}
                  <span
                    className={`absolute inset-x-4 -bottom-0.5 h-[2px] origin-left rounded-full bg-gradient-to-r from-gold to-sunset transition-transform duration-500 ${
                      active === id ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <a href={site.phoneHref} className="hidden items-center gap-2 text-sm text-ivory/80 hover:text-gold xl:flex">
              <Phone className="h-4 w-4" /> {site.phoneDisplay}
            </a>
            <button onClick={() => go("booking")} className="btn-gold hidden rounded-full px-5 py-2.5 text-sm font-bold sm:block">
              Book Now
            </button>
            <button
              onClick={() => setOpen((v) => !v)}
              className="glass grid h-11 w-11 place-items-center rounded-full lg:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </header>

      {/* mobile menu */}
      <div
        ref={menuRef}
        className="fixed inset-0 z-40 hidden flex-col justify-center bg-jungle-950/95 px-8 backdrop-blur-xl lg:hidden"
        style={{ clipPath: "circle(0% at 100% 0%)" }}
      >
        <ul className="space-y-3">
          {navLinks.map(({ id, label }, i) => (
            <li key={id} data-mlink>
              <button onClick={() => go(id)} className="flex items-baseline gap-4 text-left">
                <span className="text-sm font-semibold text-gold/70 tabular-nums">0{i + 1}</span>
                <span className={`text-4xl font-extrabold tracking-tight ${active === id ? "text-gold-gradient" : "text-ivory"}`}>{label}</span>
              </button>
            </li>
          ))}
        </ul>
        <div data-mlink className="mt-12 space-y-1 text-sm text-sand/70">
          <a href={site.phoneHref} className="block hover:text-gold">
            {site.phoneDisplay}
          </a>
          <a href={`mailto:${site.email}`} className="block hover:text-gold">
            {site.email}
          </a>
        </div>
      </div>
    </>
  );
}

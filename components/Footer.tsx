"use client";

import { navLinks, site } from "@/lib/site";
import { scrollToSection } from "@/lib/gsap";
import { ElephantLogo } from "./ui/Brand";

export default function Footer() {
  return (
    <footer className="relative mt-10 border-t border-white/10 bg-jungle-950/85 backdrop-blur-xl">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr] md:px-8">
        <div>
          <div className="flex items-center gap-3">
            <ElephantLogo className="h-14 w-14" />
            <div>
              <p className="font-script text-2xl">
                Roaming <span className="text-gold-gradient">Giants</span>
              </p>
              <p className="section-eyebrow text-[10px] font-semibold text-sand/70">SAFARI · SRI LANKA</p>
            </div>
          </div>
          <p className="mt-5 max-w-sm font-script text-lg text-ivory/70">{site.tagline}</p>
        </div>
        <div>
          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-gold">Explore</p>
          <ul className="grid grid-cols-2 gap-2 text-sm text-ivory/70">
            {navLinks.map((l) => (
              <li key={l.id}>
                <button onClick={() => scrollToSection(l.id)} className="hover:text-gold">
                  {l.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="text-sm text-ivory/70">
          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-gold">Get in touch</p>
          <a href={site.phoneHref} className="block hover:text-gold">
            {site.phoneDisplay}
          </a>
          <a href={`mailto:${site.email}`} className="mt-1 block hover:text-gold">
            {site.email}
          </a>
          <p className="mt-1">{site.address}</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-ivory/40">
        © 2026 {site.name}. Crafted with love in {site.country}.
      </div>
    </footer>
  );
}

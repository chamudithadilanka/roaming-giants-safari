import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { site } from "@/lib/site";
import SectionHeading from "../ui/SectionHeading";
import { FacebookIcon, InstagramIcon, TripadvisorIcon, WhatsAppIcon } from "../ui/Brand";

export default function Contact() {
  const cards = [
    { icon: Phone, label: "Call us", value: site.phoneDisplay, href: site.phoneHref },
    { icon: WhatsAppIcon, label: "WhatsApp", value: "Chat with us instantly", href: `https://wa.me/${site.whatsappNumber}` },
    { icon: Mail, label: "Email", value: site.email, href: `mailto:${site.email}` },
    { icon: Clock, label: "Opening hours", value: site.hours },
  ];

  return (
    <section id="contact" className="relative pt-28 pb-16 md:pt-40">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          eyebrow="Contact Us"
          title={
            <>
              Let&apos;s plan your <span className="font-script font-normal text-gold-gradient">journey</span>
            </>
          }
        >
          Questions about parks, seasons or private tours? Our team is happy to help you plan the perfect safari.
        </SectionHeading>

        <div className="mt-16 grid gap-6 lg:grid-cols-2">
          <div data-stagger className="grid gap-4 sm:grid-cols-2">
            {cards.map(({ icon: Icon, label, value, href }) => {
              const inner = (
                <>
                  <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-gold/25 to-sunset/10 text-gold transition-transform group-hover:scale-110">
                    <Icon className="h-5 w-5" />
                  </span>
                  <p className="text-xs font-bold uppercase tracking-widest text-ivory/50">{label}</p>
                  <p className="mt-1 font-semibold text-ivory [overflow-wrap:anywhere]">{value}</p>
                </>
              );
              return href ? (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  className="glass group rounded-3xl p-6 transition-colors hover:border-gold/40"
                >
                  {inner}
                </a>
              ) : (
                <div key={label} className="glass group rounded-3xl p-6">
                  {inner}
                </div>
              );
            })}
            <div className="glass rounded-3xl p-6 sm:col-span-2">
              <p className="flex items-start gap-3 text-ivory/80">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                {site.address}
              </p>
              <div className="mt-5 flex gap-3">
                {[
                  { icon: FacebookIcon, href: site.social.facebook, label: "Facebook" },
                  { icon: InstagramIcon, href: site.social.instagram, label: "Instagram" },
                  { icon: TripadvisorIcon, href: site.social.tripadvisor, label: "Tripadvisor" },
                ].map(({ icon: Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-ivory/80 transition-colors hover:border-gold hover:bg-gold hover:text-jungle-950"
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div data-reveal className="glass relative min-h-[380px] overflow-hidden rounded-3xl">
            <iframe
              title="Map — Roaming Giants Safari location"
              src="https://www.google.com/maps?q=Habarana,+Sri+Lanka&z=11&output=embed"
              className="absolute inset-0 h-full w-full [filter:grayscale(0.3)_sepia(0.35)_hue-rotate(-10deg)_saturate(1.2)_brightness(0.85)]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

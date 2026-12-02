"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { CalendarDays, Users, MapPin, ShieldCheck, Clock3, Sparkles } from "lucide-react";
import { packages, site } from "@/lib/site";
import SectionHeading from "../ui/SectionHeading";
import { WhatsAppIcon } from "../ui/Brand";

type Form = {
  name: string;
  phone: string;
  email: string;
  pkg: string;
  date: string;
  adults: number;
  children: number;
  pickup: string;
  notes: string;
};

const todayISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

export default function Booking() {
  const [form, setForm] = useState<Form>({
    name: "",
    phone: "",
    email: "",
    pkg: packages[1].id,
    date: "",
    adults: 2,
    children: 0,
    pickup: "",
    notes: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const onSelect = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      setForm((f) => ({ ...f, pkg: id }));
    };
    window.addEventListener("safari:select-package", onSelect);
    return () => window.removeEventListener("safari:select-package", onSelect);
  }, []);

  const selected = packages.find((p) => p.id === form.pkg) ?? packages[0];
  const guests = form.adults + form.children;
  const jeeps = Math.max(1, Math.ceil(guests / 6));
  const estimate = jeeps * selected.price;

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const bump = (k: "adults" | "children", d: number) => {
    setForm((f) => ({ ...f, [k]: Math.min(30, Math.max(k === "adults" ? 1 : 0, f[k] + d)) }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const validate = () => {
    const e: typeof errors = {};
    if (form.name.trim().length < 2) e.name = "Please enter your name";
    if (!/^[+\d][\d\s-]{6,}$/.test(form.phone.trim())) e.phone = "Enter a valid phone / WhatsApp number";
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email";
    if (!form.date) e.date = "Pick a safari date";
    else if (form.date < todayISO()) e.date = "Date can't be in the past";
    if (form.adults < 1) e.adults = "At least 1 adult";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const message = useMemo(
    () =>
      [
        `*New Safari Booking — ${site.name}*`,
        ``,
        `*Package:* ${selected.name} (${selected.park})`,
        `*Date:* ${form.date || "-"}`,
        `*Guests:* ${form.adults} adult(s), ${form.children} child(ren)`,
        `*Name:* ${form.name}`,
        `*Phone:* ${form.phone}`,
        form.email ? `*Email:* ${form.email}` : null,
        form.pickup ? `*Pickup:* ${form.pickup}` : null,
        form.notes ? `*Notes:* ${form.notes}` : null,
        ``,
        `Estimated: $${estimate} (${jeeps} jeep${jeeps > 1 ? "s" : ""})`,
      ]
        .filter((l) => l !== null)
        .join("\n"),
    [form, selected, estimate, jeeps],
  );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    window.open(`https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    setSent(true);
  };

  const err = (k: keyof Form) => errors[k] && <p className="mt-1.5 text-xs font-medium text-ember">{errors[k]}</p>;

  return (
    <section id="booking" className="relative py-28 md:py-40">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          eyebrow="Online Booking"
          title={
            <>
              Reserve your <span className="font-script font-normal text-gold-gradient">jeep</span>
            </>
          }
        >
          Fill in the details and send your request straight to our team on WhatsApp. We usually reply within 30 minutes.
        </SectionHeading>

        <div className="mt-16 grid gap-6 lg:grid-cols-[1fr_1.5fr]">
          {/* summary panel */}
          <aside data-reveal className="glass flex flex-col rounded-[2rem] p-7 md:p-9">
            <p className="text-xs font-bold uppercase tracking-widest text-gold">Your safari</p>
            <h3 className="mt-2 text-3xl font-extrabold text-ivory">{selected.name}</h3>
            <p className="mt-1 text-sm text-ivory/60">{selected.park}</p>

            <dl className="mt-8 space-y-4 text-sm">
              {[
                { icon: Clock3, k: "Duration", v: `${selected.duration} · ${selected.time}` },
                { icon: CalendarDays, k: "Date", v: form.date || "Not selected" },
                { icon: Users, k: "Guests", v: `${guests} guest${guests !== 1 ? "s" : ""} · ${jeeps} jeep${jeeps > 1 ? "s" : ""}` },
                { icon: MapPin, k: "Pickup", v: form.pickup || "Tell us your hotel" },
              ].map(({ icon: Icon, k, v }) => (
                <div key={k} className="flex items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gold/10 text-gold">
                    <Icon className="h-4 w-4" />
                  </span>
                  <dt className="w-20 text-ivory/50">{k}</dt>
                  <dd className="font-semibold text-ivory">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 rounded-2xl border border-gold/20 bg-gold/5 p-5">
              <p className="text-xs uppercase tracking-widest text-ivory/50">Estimated total</p>
              <p className="text-gold-gradient mt-1 text-5xl font-black tabular-nums">${estimate}</p>
              <p className="mt-1 text-xs text-ivory/50">Pay on the day · Park tickets not included</p>
            </div>

            <ul className="mt-auto space-y-2 pt-8 text-sm text-ivory/70">
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-leaf" /> Free cancellation up to 24 hours before
              </li>
              <li className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-leaf" /> No booking fees, no prepayment
              </li>
            </ul>
          </aside>

          {/* form */}
          <form data-reveal onSubmit={submit} noValidate className="glass rounded-[2rem] p-7 md:p-9">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="mb-2 block text-sm font-semibold text-ivory/80">Safari package</span>
                <select className="field" value={form.pkg} onChange={(e) => set("pkg", e.target.value)}>
                  {packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — ${p.price} / jeep
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="mb-2 block text-sm font-semibold text-ivory/80">Full name *</span>
                <input className="field" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Your name" autoComplete="name" />
                {err("name")}
              </label>
              <label>
                <span className="mb-2 block text-sm font-semibold text-ivory/80">Phone / WhatsApp *</span>
                <input
                  className="field"
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  placeholder="+94 77 000 0000"
                  inputMode="tel"
                  autoComplete="tel"
                />
                {err("phone")}
              </label>
              <label>
                <span className="mb-2 block text-sm font-semibold text-ivory/80">Email</span>
                <input
                  className="field"
                  type="email"
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
                {err("email")}
              </label>
              <label>
                <span className="mb-2 block text-sm font-semibold text-ivory/80">Safari date *</span>
                <input className="field" type="date" onFocus={(e) => (e.currentTarget.min = todayISO())} value={form.date} onChange={(e) => set("date", e.target.value)} />
                {err("date")}
              </label>

              <div className="grid grid-cols-2 gap-5 sm:col-span-2">
                {(["adults", "children"] as const).map((k) => (
                  <div key={k}>
                    <span className="mb-2 block text-sm font-semibold capitalize text-ivory/80">{k}</span>
                    <div className="field flex items-center justify-between !py-2">
                      <button
                        type="button"
                        className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-lg hover:bg-gold hover:text-jungle-950"
                        onClick={() => bump(k, -1)}
                        aria-label={`Fewer ${k}`}
                      >
                        −
                      </button>
                      <span className="text-lg font-bold tabular-nums" aria-live="polite">
                        {form[k]}
                      </span>
                      <button
                        type="button"
                        className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-lg hover:bg-gold hover:text-jungle-950"
                        onClick={() => bump(k, 1)}
                        aria-label={`More ${k}`}
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <label className="sm:col-span-2">
                <span className="mb-2 block text-sm font-semibold text-ivory/80">Hotel / pickup location</span>
                <input className="field" value={form.pickup} onChange={(e) => set("pickup", e.target.value)} placeholder="e.g. Cinnamon Lodge, Habarana" />
              </label>
              <label className="sm:col-span-2">
                <span className="mb-2 block text-sm font-semibold text-ivory/80">Special requests</span>
                <textarea
                  className="field min-h-28 resize-y"
                  value={form.notes}
                  onChange={(e) => set("notes", e.target.value)}
                  placeholder="Dietary needs, camera gear, child seats…"
                />
              </label>
            </div>

            <button
              type="submit"
              className="mt-7 inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#25d366] px-6 py-4 text-base font-bold text-[#06230f] shadow-[0_15px_40px_-15px_#25d366] transition-transform hover:scale-[1.02]"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Send booking via WhatsApp
            </button>
            {sent ? (
              <p className="mt-4 text-center text-sm text-leaf" role="status">
                WhatsApp opened with your booking. Just hit send and we&apos;ll confirm shortly!
              </p>
            ) : (
              <p className="mt-4 text-center text-xs text-ivory/45">Opens WhatsApp with your booking details pre-filled. Nothing is charged now.</p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}

import { Binoculars, CarFront, Hotel, Leaf } from "lucide-react";
import SectionHeading from "../ui/SectionHeading";

const features = [
  {
    icon: Binoculars,
    title: "Expert Trackers",
    text: "Local naturalists who have tracked these herds for decades and know every waterhole.",
  },
  {
    icon: CarFront,
    title: "Open-Top Jeeps",
    text: "Modified 4×4 safari jeeps with 360° views, cushioned seats and charging points.",
  },
  {
    icon: Leaf,
    title: "Ethical Viewing",
    text: "We keep a respectful distance and never chase, feed or crowd the animals.",
  },
  {
    icon: Hotel,
    title: "Hotel Pickup",
    text: "Free pickup and drop-off from hotels in Habarana, Sigiriya and Dambulla.",
  },
];

// TODO: replace with your real numbers
const stats = [
  { value: 12, suffix: "+", label: "Years in the wild" },
  { value: 8500, suffix: "+", label: "Happy travellers" },
  { value: 300, suffix: "+", label: "Elephants at The Gathering" },
  { value: 4.9, suffix: "★", label: "Average guest rating", decimals: 1 },
];

export default function About() {
  return (
    <section id="about" className="relative py-28 md:py-40">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 md:px-8 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionHeading
            align="left"
            eyebrow="About Us"
            title={
              <>
                Born in the land of the <span className="font-script font-normal text-gold-gradient">Giants</span>
              </>
            }
          />
          <div data-reveal className="mt-8 space-y-5 text-base leading-relaxed text-ivory/75 md:text-lg">
            <p>
              Roaming Giants Safari is a family-run safari company from the cultural triangle of Sri Lanka. We grew up beside Minneriya
              tank, watching wild elephants roam the grasslands at sunset, and we started this company to share that magic with travellers
              from all over the world.
            </p>
            <p>
              Every safari is led by a local tracker who reads the jungle like a book, so you get closer to the herds, see more wildlife and
              leave with unforgettable photographs, while we protect the giants we love.
            </p>
          </div>
          <blockquote data-reveal className="mt-8 border-l-2 border-gold pl-5 font-script text-2xl text-gold-soft">
            &ldquo;The elephants don&apos;t belong to us. We belong to their land.&rdquo;
          </blockquote>
        </div>

        <div data-stagger className="grid gap-4 sm:grid-cols-2">
          {features.map(({ icon: Icon, title, text }, i) => (
            <div
              key={title}
              className={`glass group rounded-3xl p-6 transition-colors duration-500 hover:border-gold/40 ${i % 2 ? "sm:translate-y-10" : ""}`}
            >
              <span className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-gold/25 to-sunset/10 text-gold transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="text-lg font-bold text-ivory">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ivory/65">{text}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-24 max-w-7xl px-5 md:px-8">
        <dl data-stagger className="glass grid grid-cols-2 divide-white/10 overflow-hidden rounded-3xl md:grid-cols-4 md:divide-x">
          {stats.map((s) => (
            <div key={s.label} className="p-6 text-center md:p-8">
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <span
                  data-count={s.value}
                  data-decimals={s.decimals ?? 0}
                  data-suffix={s.suffix}
                  className="text-gold-gradient block text-4xl font-black tabular-nums md:text-5xl"
                >
                  0{s.suffix}
                </span>
                <span className="mt-2 block text-xs font-semibold uppercase tracking-widest text-ivory/60">{s.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

import type { ReactNode } from "react";

export default function SectionHeading({
  eyebrow,
  title,
  children,
  align = "center",
}: {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  align?: "center" | "left";
}) {
  const center = align === "center";
  return (
    <div className={`${center ? "mx-auto text-center" : ""} max-w-3xl`}>
      <p data-reveal className={`section-eyebrow mb-4 flex items-center gap-3 text-xs font-bold text-gold ${center ? "justify-center" : ""}`}>
        <span className="h-px w-8 bg-gold/60" />
        {eyebrow.toUpperCase()}
        <span className="h-px w-8 bg-gold/60" />
      </p>
      <h2 data-split className="text-4xl font-extrabold leading-[1.08] tracking-tight text-ivory md:text-6xl">
        {title}
      </h2>
      {children && (
        <p data-reveal className="mt-6 text-base leading-relaxed text-ivory/70 md:text-lg">
          {children}
        </p>
      )}
    </div>
  );
}

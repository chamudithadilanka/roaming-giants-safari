import type { SVGProps } from "react";

/** Elephant-head emblem inspired by the Roaming Giants logo. */
export function ElephantLogo({ className, drawable = false, ...rest }: SVGProps<SVGSVGElement> & { drawable?: boolean }) {
  const stroke = drawable ? { "data-draw": true } : {};
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" {...rest}>
      <defs>
        <linearGradient id="rg-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe08a" />
          <stop offset="0.5" stopColor="#ffc233" />
          <stop offset="1" stopColor="#ff7a1a" />
        </linearGradient>
      </defs>
      {/* swoosh ring */}
      <path {...stroke} d="M16 66 A38 38 0 1 1 74 90" stroke="url(#rg-gold)" strokeWidth="3.2" strokeLinecap="round" />
      {/* grass */}
      <path {...stroke} d="M8 88 C22 78 34 76 46 80" stroke="#7ed957" strokeWidth="3" strokeLinecap="round" />
      <path {...stroke} d="M14 94 C24 86 34 84 44 86" stroke="#4caf50" strokeWidth="2.4" strokeLinecap="round" />
      {/* ear */}
      <path
        {...stroke}
        d="M50 24 C62 14 82 19 84 37 C86 54 76 66 63 63 C56 61 53 56 53 50"
        stroke="#fff6e5"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* head + trunk */}
      <path
        {...stroke}
        d="M52 22 C38 16 24 22 22 36 C21 44 24 50 26 56 C28 64 26 72 20 77 C17 80 19 85 24 83 C32 80 36 71 37 63 C38 59 41 58 44 60 C49 62 54 58 55 52"
        stroke="#fff6e5"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* tusk */}
      <path {...stroke} d="M39 59 C42 68 50 72 59 69" stroke="url(#rg-gold)" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="36" cy="37" r="2.4" fill="#fff6e5" />
    </svg>
  );
}

/** Side-view elephant silhouette used as an image placeholder. */
export function ElephantSilhouette({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 130" className={className} fill="currentColor" aria-hidden>
      {/* far-side legs */}
      <path d="M146 92 L150 122 L162 122 L160 88 Z M64 92 L66 122 L78 122 L80 94 Z" opacity="0.75" />
      <path d="M30 82 C24 60 34 34 62 26 C82 20 112 20 130 28 C138 22 150 18 160 22 C176 26 184 40 182 54 C181 62 178 68 178 76 C178 90 182 104 190 112 C192 116 188 120 184 117 C172 108 166 94 166 82 C164 86 160 88 156 88 L156 122 L142 122 L140 96 C120 100 96 100 76 96 L74 122 L60 122 L58 96 C46 94 34 90 30 82 Z" />
      <path d="M146 36 C160 30 170 42 166 58 C163 70 150 72 144 62 C140 54 140 42 146 36 Z" fill="#000" fillOpacity="0.35" />
      <path d="M166 84 C172 93 180 95 187 90" stroke="#f3ead6" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M32 66 C24 72 22 84 24 96" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function FacebookIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.9v3h2.6V21h3z" />
    </svg>
  );
}

export function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function WhatsAppIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.5-.3z" />
    </svg>
  );
}

export function TripadvisorIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden {...props}>
      <circle cx="7" cy="13" r="3.5" />
      <circle cx="17" cy="13" r="3.5" />
      <circle cx="7" cy="13" r="1" fill="currentColor" />
      <circle cx="17" cy="13" r="1" fill="currentColor" />
      <path d="M3 9.5c2.5-2 5.5-3 9-3s6.5 1 9 3M12 6.5 12 9" strokeLinecap="round" />
    </svg>
  );
}

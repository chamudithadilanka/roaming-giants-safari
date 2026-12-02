import { site } from "@/lib/site";
import { WhatsAppIcon } from "./ui/Brand";

export default function WhatsAppFab() {
  return (
    <a
      href={`https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(`Hi ${site.name}! I'd like to know more about your safaris.`)}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      className="group fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25d366] text-white shadow-[0_10px_30px_-5px_rgba(37,211,102,0.6)] transition-transform hover:scale-110"
    >
      <span className="absolute inset-0 animate-ping rounded-full bg-[#25d366] opacity-30" />
      <WhatsAppIcon className="relative h-7 w-7" />
    </a>
  );
}

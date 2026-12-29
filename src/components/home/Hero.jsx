import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { ArrowRight, MapPin, Clock, Phone } from "lucide-react";
import { useSite } from "@/lib/SiteContext";

export default function Hero() {
  const site = useSite();

  return (
    <section className="relative flex min-h-[78svh] flex-col justify-end overflow-hidden sm:min-h-[88svh]">
      <Image
        src={site.hero_image_url}
        alt={`${site.business_name} featured hardware`}
        className="absolute inset-0 h-full w-full object-cover"
        fittingType="fill"
        focalPointY={0.45}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to top, var(--brand-bg) 4%, color-mix(in srgb, var(--brand-bg) 82%, transparent) 38%, color-mix(in srgb, var(--brand-bg) 45%, transparent) 100%)",
        }}
      />

      <div className="relative mx-auto w-full max-w-[1400px] px-4 pb-8 pt-28 sm:px-6 sm:pb-10 sm:pt-40 lg:px-10 lg:pb-14">
        {site.hero_eyebrow ? (
          <p className="eyebrow fade-up" style={{ animationDelay: "0.05s" }}>
            {site.hero_eyebrow}
          </p>
        ) : null}
        <h1
          className="fade-up mt-6 max-w-[19ch] text-[clamp(2.6rem,6.6vw,5.4rem)] break-words font-medium leading-[0.98]"
          style={{ animationDelay: "0.14s", color: "var(--brand-ink)" }}
        >
          {site.hero_headline}
        </h1>
        {site.hero_subheadline ? (
          <p
            className="fade-up mt-7 max-w-xl text-[15px] leading-relaxed"
            style={{ animationDelay: "0.24s", color: "var(--brand-muted)" }}
          >
            {site.hero_subheadline}
          </p>
        ) : null}

        <div className="fade-up mt-7 grid grid-cols-1 gap-3 sm:mt-9 sm:flex sm:flex-wrap sm:items-center" style={{ animationDelay: "0.32s" }}>
          <Link to="/products" className="btn-brand group !px-4 text-center sm:!px-6">
            Browse the collection
            <ArrowRight size={14} strokeWidth={2} className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <Link to="/store" className="btn-ghost-brand !px-4 text-center sm:!px-6">
            Hours & directions
          </Link>
        </div>
      </div>

      <div
        className="relative border-t"
        style={{ borderColor: "color-mix(in srgb, var(--brand-ink) 10%, transparent)", backgroundColor: "color-mix(in srgb, var(--brand-bg) 72%, transparent)", backdropFilter: "blur(10px)" }}
      >
        <div className="mx-auto grid max-w-[1400px] divide-y px-4 sm:px-6 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:px-10" style={{ borderColor: "color-mix(in srgb, var(--brand-ink) 8%, transparent)" }}>
          <div className="flex items-center gap-3 py-3.5 sm:py-5 sm:pr-6">
            <MapPin size={15} strokeWidth={1.5} style={{ color: "var(--brand-primary)" }} />
            <span className="text-[13px]" style={{ color: "var(--brand-muted)" }}>
              {site.address_line1}, {site.city}
            </span>
          </div>
          <div className="flex items-center gap-3 py-3.5 sm:py-5 sm:px-6">
            <Clock size={15} strokeWidth={1.5} style={{ color: "var(--brand-primary)" }} />
            <span className="text-[13px]" style={{ color: "var(--brand-muted)" }}>
              Open today · {site.hours[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1]?.hours || "See hours"}
            </span>
          </div>
          <div className="flex items-center gap-3 py-3.5 sm:py-5 sm:pl-6">
            <Phone size={15} strokeWidth={1.5} style={{ color: "var(--brand-primary)" }} />
            <a
              href={`tel:${String(site.phone).replace(/[^\d+]/g, "")}`}
              className="text-[13px] transition-opacity hover:opacity-70"
              style={{ color: "var(--brand-muted)" }}
            >
              {site.phone}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
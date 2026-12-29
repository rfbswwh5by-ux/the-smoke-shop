import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import ProductImage from "@/components/site/ProductImage";
import { productImages } from "@/lib/productImages";
import { useSite } from "@/lib/SiteContext";

const AVAILABILITY = {
  in_stock: { label: "In stock now", color: "#4ade80" },
  low_stock: { label: "Low stock", color: "#fbbf24" },
  out_of_stock: { label: "Currently out of stock", color: "#71717a" },
  special_order: { label: "Special order", color: "#38bdf8" },
};

export default function ProductDetailDialog({ product, open, onOpenChange }) {
  const site = useSite();
  const [selected, setSelected] = useState({ id: null, index: 0 });
  if (!product) return null;
  const photos = productImages(product);
  const index = selected.id === product.id && selected.index < photos.length ? selected.index : 0;
  const availability = AVAILABILITY[product.availability] || AVAILABILITY.in_stock;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[92dvh] w-[calc(100%-16px)] gap-0 overflow-y-auto border-0 p-0 sm:max-w-3xl"
        style={{ backgroundColor: "var(--brand-surface)", borderRadius: 0 }}
      >
        <div className="grid md:grid-cols-2">
          <div className="min-w-0 bg-[#0b0b0c]">
            <div className="relative aspect-[4/3] w-full md:aspect-square">
              <ProductImage src={photos[index]} category={product.category} alt={product.name} className="absolute inset-0 h-full w-full object-contain" />
            </div>
            {photos.length > 1 ? (
              <div className="flex gap-2 overflow-x-auto p-3" aria-label="Product photos">
                {photos.map((url, i) => (
                  <button key={url} type="button" onClick={() => setSelected({ id: product.id, index: i })} aria-label={"Show photo " + (i + 1)} aria-pressed={i === index}
                    className="h-14 w-14 shrink-0 overflow-hidden border-2"
                    style={{ borderColor: i === index ? "var(--brand-primary)" : "transparent", borderRadius: "var(--brand-radius)" }}>
                    <ProductImage src={url} category={product.category} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="min-w-0 flex flex-col p-5 sm:p-8 [overflow-wrap:anywhere]">
            <p className="eyebrow">{product.brand || product.category}</p>
            <DialogTitle className="mt-3 text-2xl font-medium leading-tight" style={{ color: "var(--brand-ink)" }}>
              {product.name}
            </DialogTitle>
            <DialogDescription className="sr-only">Product details for {product.name}</DialogDescription>

            <div className="mt-4 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: availability.color }} />
              <span className="font-mono text-[10px] uppercase" style={{ letterSpacing: "0.16em", color: "var(--brand-muted)" }}>
                {availability.label}
              </span>
            </div>

            {product.description ? (
              <p className="mt-5 whitespace-pre-line text-sm leading-relaxed" style={{ color: "var(--brand-muted)" }}>
                {product.description}
              </p>
            ) : null}

            {product.specs?.length ? (
              <dl className="mt-6 divide-y" style={{ borderColor: "color-mix(in srgb, var(--brand-ink) 8%, transparent)" }}>
                {product.specs.map((spec, index) => (
                  <div key={`${spec.label}-${index}`} className="flex justify-between gap-4 py-2.5">
                    <dt className="font-mono text-[10px] uppercase" style={{ letterSpacing: "0.14em", color: "var(--brand-muted)" }}>
                      {spec.label}
                    </dt>
                    <dd className="text-right text-[13px]" style={{ color: "var(--brand-ink)" }}>
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}

            <div className="mt-auto pt-7">
              {product.price_display ? (
                <p className="font-mono text-xl" style={{ color: "var(--brand-ink)" }}>
                  {product.price_display}
                </p>
              ) : null}
              <p className="mt-2 text-[11px] leading-relaxed" style={{ color: "var(--brand-muted)" }}>
                Available in store only. No online sales, ordering or delivery. {site.age_minimum || 21}+ with valid photo ID.
              </p>
              {site.phone ? (
                <a
                  href={`tel:${String(site.phone).replace(/[^\d+]/g, "")}`}
                  className="btn-brand mt-5 w-full"
                >
                  Call to check availability
                </a>
              ) : (
                <Link to="/contact" className="btn-brand mt-5 w-full">Ask about this product</Link>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
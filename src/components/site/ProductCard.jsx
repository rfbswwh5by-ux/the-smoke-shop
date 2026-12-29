import ProductImage from "@/components/site/ProductImage";

const AVAILABILITY = {
  in_stock: { label: "In stock", color: "#4ade80" },
  low_stock: { label: "Low stock", color: "#fbbf24" },
  out_of_stock: { label: "Out of stock", color: "#a1a1aa" },
  special_order: { label: "Special order", color: "#38bdf8" },
};

export default function ProductCard({ product, onOpen }) {
  const availability = AVAILABILITY[product.availability] || AVAILABILITY.in_stock;
  const extra = Array.isArray(product.images) ? product.images.length : 0;

  return (
    <article className="group relative h-full min-w-0 overflow-hidden border transition-colors hover:border-[var(--brand-primary)]" style={{ backgroundColor: "var(--brand-surface)", borderColor: "color-mix(in srgb, var(--brand-ink) 10%, transparent)", borderRadius: "var(--brand-radius)" }}>
      <button
        type="button"
        onClick={() => onOpen?.(product)}
        aria-label={"View " + product.name}
        className="flex h-full w-full flex-col text-left focus-visible:outline-offset-[-3px]"
      >
        <span className="relative block aspect-square w-full overflow-hidden" style={{ backgroundColor: "#0b0b0c" }}>
          <ProductImage
            src={product.image_url}
            category={product.category}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
          />
          {extra ? (
            <span className="absolute bottom-2 right-2 rounded-sm bg-black/75 px-2 py-1 font-mono text-[10px] text-white">
              {extra + 1} photos
            </span>
          ) : null}
        </span>
        <span className="flex w-full flex-1 flex-col p-3 sm:p-4">
          <span className="block min-h-4 truncate font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--brand-muted)" }}>
            {product.brand || product.category || ""}
          </span>
          <span className="mt-1.5 line-clamp-2 min-h-[2.75rem] break-words font-heading text-sm font-medium leading-[1.375rem] sm:text-[15px]" style={{ color: "var(--brand-ink)" }}>
            {product.name}
          </span>
          <span className="mt-auto flex w-full flex-wrap items-center justify-between gap-x-2 gap-y-1 pt-3">
            <span className="break-words font-mono text-sm font-medium" style={{ color: "var(--brand-ink)" }}>
              {product.price_display || ""}
            </span>
            <span className="flex items-center gap-1.5 text-[11px]" style={{ color: "var(--brand-muted)" }}>
              <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: availability.color }} />
              {availability.label}
            </span>
          </span>
        </span>
      </button>
    </article>
  );
}

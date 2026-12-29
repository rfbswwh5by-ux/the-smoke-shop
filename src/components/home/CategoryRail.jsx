import { Link } from "@tanstack/react-router";
import ProductImage from "@/components/site/ProductImage";
import { ArrowUpRight } from "lucide-react";
import { categoryImage } from "@/lib/defaultMedia";

export default function CategoryRail({ categories }) {
  if (!categories?.length) return null;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {categories.map((category) => (
        <Link
          key={category.id}
          to="/products"
          search={{ category: category.slug || category.name }}
          className="group relative block overflow-hidden"
          style={{ backgroundColor: "var(--brand-surface)", borderRadius: "var(--brand-radius)" }}
        >
          <div className="relative aspect-square w-full overflow-hidden sm:aspect-[4/5]">
            <ProductImage
              src={category.image_url || categoryImage(category.name)}
              category={category.name}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover opacity-80 transition-all duration-500 motion-safe:group-hover:scale-105"
            />
            <div
              className="absolute inset-0"
              style={{ background: "linear-gradient(to top, rgba(5,5,5,0.92) 8%, rgba(5,5,5,0.15) 62%)" }}
            />
            <div className="absolute inset-x-0 bottom-0 p-4">
              <p className="line-clamp-2 break-words text-sm font-medium leading-tight text-white">
                {category.name}
              </p>
              <div className="mt-2 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase" style={{ letterSpacing: "0.12em", color: "#d4d4d8" }}>
                  {category.count ? `${category.count} ${category.count === 1 ? "item" : "items"}` : "View"}
                </span>
                <ArrowUpRight
                  size={13}
                  strokeWidth={1.7}
                  className="opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  style={{ color: "var(--brand-primary)" }}
                />
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import PageHeader from "@/components/site/PageHeader";
import ProductCard from "@/components/site/ProductCard";
import ProductDetailDialog from "@/components/site/ProductDetailDialog";
import Reveal from "@/components/site/Reveal";
import { useCatalog } from "@/lib/catalog";
import Pagination from "@/components/site/Pagination";

export const Route = createFileRoute("/_site/products")({
  validateSearch: (search) => ({
    category: typeof search.category === "string" ? search.category : undefined,
  }),
  component: ProductsPage,
});

function ProductsPage() {
  const { category } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(null);
  const filterKey = JSON.stringify([category || "", query.trim()]);
  const [paging, setPaging] = useState({ key: filterKey, page: 1 });
  const page = paging.key === filterKey ? paging.page : 1;
  if (paging.key !== filterKey) setPaging({ key: filterKey, page: 1 });
  const { products: visible, categories, loading, total, pages, page: currentPage, error, retry } = useCatalog({
    view: "products",
    page,
    query: query.trim(),
    ...(category ? { category } : {}),
  });

  const activeCategory = useMemo(() => {
    if (!category) return null;
    return categories.find((item) => item.slug === category || item.name === category) || null;
  }, [category, categories]);

  const select = (slug) => navigate({ search: slug ? { category: slug } : {} });

  return (
    <>
      <PageHeader
        eyebrow="The collection"
        title={activeCategory ? activeCategory.name : "Everything on our shelves."}
        description={
          activeCategory?.description ||
          "A short, deliberate list. Every device, bottle and coil here has been run by someone behind the counter. Nothing is sold online — come in and we'll walk you through it."
        }
      />

      <section id="product-results" className="scroll-mt-20 px-4 py-6 sm:px-6 sm:py-10 lg:px-10">
        <div className="mx-auto max-w-[1400px]">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="no-scrollbar -mx-1 flex min-w-0 gap-2 overflow-x-auto px-1 pb-1" aria-label="Product categories">
              <button
                type="button"
                onClick={() => select(null)}
                aria-pressed={!activeCategory}
                className="min-h-10 shrink-0 px-4 py-2 font-mono text-[11px] uppercase transition-colors"
                style={{
                  letterSpacing: "0.16em",
                  borderRadius: "var(--brand-radius)",
                  border: "1px solid",
                  borderColor: !activeCategory ? "var(--brand-primary)" : "color-mix(in srgb, var(--brand-ink) 14%, transparent)",
                  color: !activeCategory ? "var(--brand-primary)" : "var(--brand-muted)",
                }}
              >
                All products
              </button>
              {categories.map((item) => {
                const isActive = activeCategory?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => select(item.slug)}
                    aria-pressed={isActive}
                    className="min-h-10 shrink-0 px-4 py-2 font-mono text-[11px] uppercase transition-colors"
                    style={{
                      letterSpacing: "0.16em",
                      borderRadius: "var(--brand-radius)",
                      border: "1px solid",
                      borderColor: isActive ? "var(--brand-primary)" : "color-mix(in srgb, var(--brand-ink) 14%, transparent)",
                      color: isActive ? "var(--brand-primary)" : "var(--brand-muted)",
                    }}
                  >
                    {item.name}
                  </button>
                );
              })}
            </div>

            <div className="flex min-h-11 shrink-0 items-center gap-3 border px-4 py-2.5 focus-within:border-[var(--brand-primary)] lg:w-80" style={{ borderColor: "color-mix(in srgb, var(--brand-ink) 18%, transparent)", borderRadius: "var(--brand-radius)", backgroundColor: "var(--brand-surface)" }}>
              <Search size={15} strokeWidth={1.6} style={{ color: "var(--brand-muted)" }} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search name, brand or category"
                type="search"
                className="w-full min-w-0 bg-transparent text-base outline-none sm:text-sm [&::-webkit-search-cancel-button]:hidden"
                style={{ color: "var(--brand-ink)" }}
                aria-label="Search products"
                maxLength={1000}
              />
              {query ? <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="p-1" style={{ color: "var(--brand-muted)" }}><X size={16} /></button> : null}
            </div>
          </div>

          <p aria-live="polite" className="mt-6 font-mono text-[11px] uppercase" style={{ letterSpacing: "0.16em", color: "var(--brand-muted)" }}>
            {loading ? "Loading" : `${total} ${total === 1 ? "product" : "products"}`}
          </p>

          {loading ? (
            <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="animate-pulse">
                  <div className="aspect-square w-full" style={{ backgroundColor: "var(--brand-surface)" }} />
                  <div className="mt-4 h-3 w-2/3" style={{ backgroundColor: "var(--brand-surface)" }} />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="mt-16 text-center" role="alert">
              <p>Could not load products.</p>
              <button type="button" className="btn-ghost-brand mt-4" onClick={retry}>Try again</button>
            </div>
          ) : visible.length ? (
            <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {visible.map((product, index) => (
                <Reveal className="h-full min-w-0" key={product.id} delay={Math.min(index * 0.04, 0.24)}>
                  <ProductCard product={product} onOpen={setActive} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-8 border px-5 py-16 text-center" style={{ borderColor: "color-mix(in srgb, var(--brand-ink) 10%, transparent)" }}>
              <p className="font-heading text-xl">Nothing matches that yet.</p>
              <p className="mt-2 text-sm" style={{ color: "var(--brand-muted)" }}>
                Try another category, or call the shop and we'll check the back room.
              </p>
              {query || category ? (
                <button type="button" className="btn-brand mt-6" onClick={() => { setQuery(""); select(null); }}>Show all products</button>
              ) : null}
            </div>
          )}
          {!loading && !error ? (
            <Pagination
              page={currentPage}
              pages={pages}
              total={total}
              pageSize={24}
              onChange={(next) => {
                setPaging({ key: filterKey, page: next });
                document.getElementById("product-results")?.scrollIntoView({ behavior: "instant", block: "start" });
              }}
            />
          ) : null}
        </div>
      </section>

      <ProductDetailDialog product={active} open={Boolean(active)} onOpenChange={(open) => !open && setActive(null)} />
    </>
  );
}
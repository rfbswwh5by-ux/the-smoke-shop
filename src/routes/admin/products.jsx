import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Plus, Search, Pencil, Trash2, Star, Eye, EyeOff, Copy, X } from "lucide-react";
import { useAdmin } from "@/lib/AdminContext";
import ProductEditor from "@/components/admin/ProductEditor";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import Pagination from "@/components/site/Pagination";
import ProductImage from "@/components/site/ProductImage";
import { AVAILABILITY_LABELS } from "@/lib/catalog";

export const Route = createFileRoute("/admin/products")({
  component: ProductsAdminPage,
});

const FILTERS = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "hidden", label: "Hidden" },
  { value: "featured", label: "Featured" },
];

function ProductsAdminPage() {
  const { api } = useAdmin();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState(null);
  const [selection, setSelection] = useState({ key: "", ids: [] });
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkCategory, setBulkCategory] = useState("");
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [reload, setReload] = useState(0);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loadError, setLoadError] = useState(false);
  const filterKey = JSON.stringify([query.trim(), filter, categoryFilter]);
  const [paging, setPaging] = useState({ key: filterKey, page: 1 });
  const page = paging.key === filterKey ? paging.page : 1;
  if (paging.key !== filterKey) setPaging({ key: filterKey, page: 1 });
  const selectionKey = JSON.stringify([filterKey, page]);
  const selected = selection.key === selectionKey ? selection.ids.filter((id) => products.some((p) => p.id === id)) : [];
  const setSelected = (ids) => setSelection({ key: selectionKey, ids });
  const allSelected = products.length > 0 && selected.length === products.length;
  const requestId = useRef(0);

  const load = useCallback(() => setReload((n) => n + 1), []);

  useEffect(() => {
    let alive = true;
    api("listCategories").then((res) => {
      if (alive) setCategories(res?.ok ? res.categories : []);
    }).catch(() => {
      if (alive) toast.error("Could not load categories.");
    });
    return () => { alive = false; };
  }, [api, reload]);

  useEffect(() => {
    const id = ++requestId.current;
    setLoading(true);
    setLoadError(false);
    const timer = setTimeout(async () => {
      try {
        const res = await api("listProducts", { paginated: true, page, query: query.trim(), filter, ...(categoryFilter !== null ? { category: categoryFilter } : {}) });
        if (id !== requestId.current) return;
        if (!res?.ok) throw new Error(res?.error || "Could not load products.");
        setProducts(res.products);
        setPagination({ total: res.total, page: res.page, pages: res.pages });
        if (res.page !== page) setPaging({ key: filterKey, page: res.page });
      } catch {
        if (id !== requestId.current) return;
        setProducts([]);
        setLoadError(true);
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    }, query.trim() ? 250 : 0);
    return () => {
      clearTimeout(timer);
      requestId.current += 1;
    };
  }, [api, page, query, filter, categoryFilter, filterKey, reload]);

  const visible = products;

  const openNew = () => {
    setEditing(null);
    setEditorOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setEditorOpen(true);
  };

  const openDuplicate = (product) => {
    const { id, created_date, updated_date, ...copy } = product;
    setEditing({ ...copy, name: String(product.name || "").slice(0, 153) + " (copy)", sku: "", is_visible: false, is_featured: false, isDuplicate: true });
    setEditorOpen(true);
  };

  const save = async (values) => {
    setSaving(true);
    try {
      const { isDuplicate, ...clean } = values;
      const res = await api("saveProduct", { ...clean, id: editing?.id });
      if (res?.ok) {
        toast.success(editing?.id ? "Product updated." : "Product added.");
        if (!values.keepOpen) {
          setEditorOpen(false);
          setEditing(null);
        }
        if (!editing?.id) {
          // Find the new product even when its display order puts it on a later page.
          setQuery(clean.name);
          setFilter("all");
          setCategoryFilter(null);
          setPaging({ key: JSON.stringify([clean.name, "all", null]), page: 1 });
        }
        setSelected([]);
        load();
        return true;
      }
      toast.error(res?.error || "Could not save that product.");
      return false;
    } catch {
      toast.error("Could not save that product. Check your connection and try again.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const bulk = async (operation) => {
    if (!selected.length || bulkBusy) return;
    setBulkBusy(true);
    try {
      const res = await api("bulkProducts", { ids: selected, operation, ...(operation === "category" ? { category: bulkCategory } : {}) });
      if (res?.ok) {
        toast.success(res.count + (res.count === 1 ? " product " : " products ") + (operation === "delete" ? "deleted." : "updated."));
        setSelected([]);
        load();
      } else {
        toast.error(res?.error || "Could not update the selected products.");
      }
    } catch {
      toast.error("Could not update the selected products. Try again.");
    } finally {
      setBulkBusy(false);
      setConfirmBulkDelete(false);
    }
  };

  const quickToggle = async (product, key) => {
    const res = await api("saveProduct", { ...product, id: product.id, [key]: !product[key] });
    if (res?.ok) {
      load();
    } else {
      toast.error(res?.error || "Could not update that product.");
    }
  };

  const remove = async () => {
    if (!pendingDelete) return;
    const res = await api("deleteProduct", { id: pendingDelete.id });
    if (res?.ok) {
      load();
      toast.success("Product deleted.");
    } else {
      toast.error(res?.error || "Could not delete that product.");
    }
    setPendingDelete(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[clamp(1.5rem,2.6vw,2rem)] font-medium">Products</h1>
          <p className="mt-2 max-w-xl text-[13px] leading-relaxed" style={{ color: "var(--brand-muted)" }}>
            Add, edit, hide or remove anything in the catalog. Categories are managed separately.
          </p>
        </div>
        <button type="button" onClick={openNew} className="btn-brand !px-5 !py-2.5">
          <Plus size={14} /> Add product
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              className="px-3 py-1.5 font-mono text-[10px] uppercase transition-colors"
              style={{
                letterSpacing: "0.14em",
                borderRadius: "var(--brand-radius)",
                border: "1px solid",
                borderColor: filter === item.value ? "var(--brand-primary)" : "color-mix(in srgb, var(--brand-ink) 14%, transparent)",
                color: filter === item.value ? "var(--brand-primary)" : "var(--brand-muted)",
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <select
          aria-label="Filter by category"
          value={categoryFilter === null ? "*" : "c:" + categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value === "*" ? null : event.target.value.slice(2))}
          className="field !w-full sm:!w-44"
          style={{ backgroundColor: "var(--brand-surface)" }}
        >
          <option value="*">All categories</option>
          <option value="c:">Uncategorised</option>
          {categories.map((category) => <option key={category.id} value={"c:" + category.name}>{category.name}</option>)}
        </select>
        <div className="flex items-center gap-2 border px-3 py-2 sm:w-64" style={{ borderColor: "color-mix(in srgb, var(--brand-ink) 14%, transparent)", borderRadius: "var(--brand-radius)" }}>
          <Search size={14} style={{ color: "var(--brand-muted)" }} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products"
            aria-label="Search products"
            maxLength={1000}
            className="w-full min-w-0 bg-transparent text-[13px] outline-none"
            style={{ color: "var(--brand-ink)" }}
          />
          {query ? <button type="button" aria-label="Clear search" onClick={() => setQuery("")} className="p-1"><X size={14} /></button> : null}
        </div>
        </div>
      </div>

      {selected.length ? (
        <div role="region" aria-label="Selected products" className="sticky top-2 z-20 flex flex-wrap items-center gap-2 border p-3" style={{ backgroundColor: "var(--brand-surface)", borderColor: "var(--brand-primary)", borderRadius: "var(--brand-radius)" }}>
          <span className="mr-auto text-[13px]">{selected.length} selected</span>
          <button type="button" disabled={bulkBusy || loading} onClick={() => bulk("show")} className="btn-ghost-brand !px-3 !py-2 disabled:opacity-50"><Eye size={14} /> Show</button>
          <button type="button" disabled={bulkBusy || loading} onClick={() => bulk("hide")} className="btn-ghost-brand !px-3 !py-2 disabled:opacity-50"><EyeOff size={14} /> Hide</button>
          <select aria-label="Move selected products to category" value={bulkCategory} onChange={(event) => setBulkCategory(event.target.value)} disabled={bulkBusy || loading} className="field !w-auto max-w-full !py-2" style={{ backgroundColor: "var(--brand-surface)" }}>
            <option value="">Uncategorised</option>
            {categories.map((category) => <option key={category.id} value={category.name}>{category.name}</option>)}
          </select>
          <button type="button" disabled={bulkBusy || loading} onClick={() => bulk("category")} className="btn-ghost-brand !px-3 !py-2 disabled:opacity-50">Move</button>
          <button type="button" disabled={bulkBusy || loading} onClick={() => setConfirmBulkDelete(true)} className="btn-ghost-brand !px-3 !py-2 disabled:opacity-50" style={{ color: "#fda4af" }}><Trash2 size={14} /> Delete</button>
          <button type="button" disabled={bulkBusy} onClick={() => setSelected([])} className="px-2 py-2 text-xs underline">Clear selection</button>
        </div>
      ) : null}

      <div
        className="overflow-x-auto"
        style={{
          backgroundColor: "var(--brand-surface)",
          border: "1px solid color-mix(in srgb, var(--brand-ink) 10%, transparent)",
          borderRadius: "var(--brand-radius)",
        }}
      >
        <table className="w-full min-w-[720px] text-left">
          <thead>
            <tr className="border-b" style={{ borderColor: "color-mix(in srgb, var(--brand-ink) 10%, transparent)" }}>
              <th className="w-10 px-3 py-3">
                <input type="checkbox" aria-label="Select all products on this page" checked={allSelected} disabled={loading || bulkBusy || !products.length} onChange={(event) => setSelected(event.target.checked ? products.map((p) => p.id) : [])} className="h-4 w-4 align-middle accent-[#e3b04b]" />
              </th>
              {["Product", "Category", "Price", "Availability", "Featured", "Visible", ""].map((heading) => (
                <th key={heading} className="px-4 py-3 font-mono text-[9px] uppercase" style={{ letterSpacing: "0.16em", color: "var(--brand-muted)" }}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-[13px]" style={{ color: "var(--brand-muted)" }}>
                  Loading products…
                </td>
              </tr>
            ) : visible.length ? (
              visible.map((product) => (
                <tr key={product.id} className="border-b last:border-0" style={{ borderColor: "color-mix(in srgb, var(--brand-ink) 7%, transparent)" }}>
                  <td className="px-3 py-3">
                    <input type="checkbox" aria-label={"Select " + product.name} checked={selected.includes(product.id)} disabled={bulkBusy} onChange={(event) => setSelected(event.target.checked ? [...selected, product.id] : selected.filter((id) => id !== product.id))} className="h-4 w-4 align-middle accent-[#e3b04b]" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-11 shrink-0 overflow-hidden" style={{ backgroundColor: "color-mix(in srgb, var(--brand-ink) 6%, transparent)" }}>
                        <ProductImage src={product.image_url} category={product.category} loading="lazy" className="h-full w-full object-cover" />
                      </div>
                      <div className="min-w-0 max-w-[280px]">
                        <p className="line-clamp-2 break-words text-[13px]">{product.name}</p>
                        {product.brand ? (
                          <p className="truncate font-mono text-[10px]" style={{ color: "var(--brand-muted)" }}>
                            {product.brand}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[12px]" style={{ color: "var(--brand-muted)" }}>
                    {product.category || "—"}
                  </td>
                  <td className="px-4 py-3 font-mono text-[12px]">{product.price_display || "—"}</td>
                  <td className="px-4 py-3 text-[12px]" style={{ color: "var(--brand-muted)" }}>
                    {AVAILABILITY_LABELS[product.availability] || "In stock"}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => quickToggle(product, "is_featured")}
                      aria-label={product.is_featured ? "Remove from featured" : "Mark as featured"}
                      style={{ color: product.is_featured ? "var(--brand-primary)" : "color-mix(in srgb, var(--brand-ink) 28%, transparent)" }}
                    >
                      <Star size={15} fill={product.is_featured ? "currentColor" : "none"} />
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => quickToggle(product, "is_visible")}
                      aria-label={product.is_visible ? "Hide product" : "Publish product"}
                      className="flex items-center gap-1.5 font-mono text-[9px] uppercase"
                      style={{ letterSpacing: "0.12em", color: product.is_visible ? "#4ade80" : "var(--brand-muted)" }}
                    >
                      {product.is_visible ? <Eye size={13} /> : <EyeOff size={13} />}
                      {product.is_visible ? "Live" : "Hidden"}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button type="button" onClick={() => openEdit(product)} aria-label="Edit product" className="p-2 hover:opacity-70">
                        <Pencil size={14} />
                      </button>
                      <button type="button" onClick={() => openDuplicate(product)} aria-label="Duplicate product" title="Duplicate product" className="p-2 hover:opacity-70">
                        <Copy size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(product)}
                        aria-label="Delete product"
                        className="p-2 hover:opacity-70"
                        style={{ color: "#fda4af" }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="px-4 py-14 text-center text-[13px]" style={{ color: "var(--brand-muted)" }}>
                  {loadError ? (
                    <span role="alert">Could not load products. <button type="button" className="underline" onClick={load}>Try again</button></span>
                  ) : (query || filter !== "all" || categoryFilter !== null ? (
                      <span>No products match these filters. <button type="button" className="underline" onClick={() => { setQuery(""); setFilter("all"); setCategoryFilter(null); }}>Clear filters</button></span>
                    ) : (
                      <span>No products yet. <button type="button" className="underline" onClick={openNew}>Add your first product</button></span>
                    ))}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {!loadError ? (
        <Pagination
          page={pagination.page}
          pages={pagination.pages}
          total={pagination.total}
          pageSize={50}
          disabled={loading}
          onChange={(next) => {
            setPaging({ key: filterKey, page: next });
            window.scrollTo({ top: 0 });
          }}
        />
      ) : null}

      <ProductEditor
        open={editorOpen}
        onOpenChange={(open) => {
          setEditorOpen(open);
          if (!open) setEditing(null);
        }}
        product={editing}
        categories={categories}
        onSave={save}
        saving={saving}
      />

      <ConfirmDialog
        open={confirmBulkDelete}
        onOpenChange={setConfirmBulkDelete}
        title={"Delete " + selected.length + (selected.length === 1 ? " product?" : " products?")}
        description="This permanently removes the selected products from the catalog and the public website. It cannot be undone."
        onConfirm={() => bulk("delete")}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title={`Delete "${pendingDelete?.name || ""}"?`}
        description="This permanently removes the product from the catalog and the public website. It cannot be undone."
        onConfirm={remove}
      />
    </div>
  );
}
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Loader2, Plus, Trash2 } from "lucide-react";
import Field, { SelectInput, TextArea, TextInput, Toggle } from "@/components/admin/Field";
import ProductImages from "@/components/admin/ProductImages";
import { AVAILABILITY_OPTIONS } from "@/lib/catalog";
import { productImages } from "@/lib/productImages";

const EMPTY = {
  name: "",
  sku: "",
  brand: "",
  category: "",
  description: "",
  image_url: "",
  images: [],
  price_display: "",
  availability: "in_stock",
  specs: [],
  is_visible: true,
  is_featured: false,
  sort_order: 0,
};

export default function ProductEditor({ open, onOpenChange, product, categories, onSave, saving }) {
  const [form, setForm] = useState(EMPTY);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      const photos = productImages(product);
      setForm({ ...EMPTY, ...(product || {}), image_url: photos[0] || "", images: photos.slice(1), specs: product?.specs || [] });
      setError("");
    }
  }, [open, product]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const updateSpec = (index, key, value) =>
    setForm((prev) => ({ ...prev, specs: prev.specs.map((row, i) => (i === index ? { ...row, [key]: value } : row)) }));

  const categoryOptions = [
    { value: "", label: "Uncategorised" },
    ...categories.map((category) => ({ value: category.name, label: category.name })),
  ];
  if (form.category && !categories.some((category) => category.name === form.category)) {
    categoryOptions.push({ value: form.category, label: form.category });
  }
  const photos = productImages(form);
  const busy = saving || uploading;

  const submit = async (another = false) => {
    if (busy) return;
    if (!form.name.trim()) {
      setError("Enter a product name.");
      return;
    }
    setError("");
    try {
      const result = await onSave({ ...form, name: form.name.trim(), keepOpen: another });
      if (result === false) return;
      if (another) {
        setForm({
          ...EMPTY,
          brand: form.brand,
          category: form.category,
          availability: form.availability,
          is_visible: form.is_visible,
          sort_order: form.sort_order,
        });
        requestAnimationFrame(() => document.getElementById("product-name")?.focus());
      }
    } catch {
      setError("Could not save that product. Check your connection and try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!busy) onOpenChange(next); }}>
      <DialogContent
        className="max-h-[92dvh] w-[calc(100%-16px)] overflow-y-auto border-0 p-0 sm:max-w-2xl"
        style={{ backgroundColor: "var(--brand-bg)", borderRadius: 0 }}
      >
        <div className="border-b p-5 pr-12 sm:p-6" style={{ borderColor: "color-mix(in srgb, var(--brand-ink) 10%, transparent)" }}>
          <DialogTitle className="text-[17px] font-medium">{product?.id ? "Edit product" : product?.isDuplicate ? "Duplicate product" : "Add product"}</DialogTitle>
          <DialogDescription className="mt-2 text-xs" style={{ color: "var(--brand-muted)" }}>
            {product?.isDuplicate
              ? "This copy starts hidden. Review it and turn on Visible on the website when you're ready."
              : "Only the product name is required. You can fill in the rest now or come back later."}
          </DialogDescription>
        </div>

        <form
          className="min-w-0"
          onSubmit={(event) => {
            event.preventDefault();
            submit(false);
          }}
        >
          <div className="space-y-5 px-5 pb-5 sm:px-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Product name (required)" htmlFor="product-name" className="sm:col-span-2">
                <TextInput id="product-name" required value={form.name} onChange={(event) => set("name", event.target.value)} maxLength={160} placeholder="For example, Classic glass pipe" />
              </Field>
              <Field label="Category" htmlFor="product-category">
                <SelectInput id="product-category" value={form.category} onChange={(event) => set("category", event.target.value)} options={categoryOptions} />
              </Field>
              <Field label="Price" htmlFor="product-price" hint="Enter an amount like 12.99, or text like From $12.">
                <TextInput id="product-price" value={form.price_display} onChange={(event) => set("price_display", event.target.value)} onBlur={() => {
                  const value = String(form.price_display || "").trim();
                  if (/^\d+(\.\d{1,2})?$/.test(value)) set("price_display", "$" + Number(value).toFixed(2));
                }} maxLength={40} placeholder="$12.99" />
              </Field>
            </div>

            <ProductImages
              images={photos}
              category={form.category}
              disabled={saving}
              onBusyChange={setUploading}
              onChange={(next) => setForm((prev) => ({ ...prev, image_url: next[0] || "", images: next.slice(1) }))}
            />

            <Field label="Description" htmlFor="product-description">
              <TextArea id="product-description" value={form.description} onChange={(event) => set("description", event.target.value)} rows={3} maxLength={4000} placeholder="A short description to help customers choose." />
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Availability" htmlFor="product-availability">
                <SelectInput id="product-availability" value={form.availability} onChange={(event) => set("availability", event.target.value)} options={AVAILABILITY_OPTIONS} />
              </Field>
              <Field label="Brand" htmlFor="product-brand">
                <TextInput id="product-brand" value={form.brand} onChange={(event) => set("brand", event.target.value)} maxLength={120} />
              </Field>
            </div>

            <div className="border-y py-1" style={{ borderColor: "color-mix(in srgb, var(--brand-ink) 10%, transparent)" }}>
              <Toggle label="Visible on the website" description="Turn off to save as hidden until you're ready." checked={form.is_visible} onChange={(value) => set("is_visible", value)} />
              <Toggle label="Feature on the homepage" checked={form.is_featured} onChange={(value) => set("is_featured", value)} />
            </div>

            <details className="border p-4" style={{ borderColor: "color-mix(in srgb, var(--brand-ink) 12%, transparent)", borderRadius: "var(--brand-radius)" }}>
              <summary className="cursor-pointer text-sm">More details (optional)</summary>
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="SKU or item code" htmlFor="product-sku" hint="You can search for this code in the admin panel.">
                    <TextInput id="product-sku" value={form.sku || ""} onChange={(event) => set("sku", event.target.value)} maxLength={80} />
                  </Field>
                  <Field label="Display order" htmlFor="product-order" hint="Lower numbers appear first.">
                    <TextInput id="product-order" type="number" value={form.sort_order} onChange={(event) => set("sort_order", Number(event.target.value))} />
                  </Field>
                </div>
                <div>
                  <p className="mb-2 text-xs" style={{ color: "var(--brand-muted)" }}>Specifications, such as size, material or flavor</p>
                  <div className="space-y-2">
                    {form.specs.map((spec, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <TextInput aria-label={"Specification " + (index + 1) + " label"} value={spec.label} onChange={(event) => updateSpec(index, "label", event.target.value)} placeholder="Size" maxLength={60} />
                        <TextInput aria-label={"Specification " + (index + 1) + " value"} value={spec.value} onChange={(event) => updateSpec(index, "value", event.target.value)} placeholder="8 in" maxLength={120} />
                        <button type="button" onClick={() => setForm((prev) => ({ ...prev, specs: prev.specs.filter((_, i) => i !== index) }))} aria-label="Remove specification" className="shrink-0 p-2 hover:opacity-70" style={{ color: "var(--brand-muted)" }}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                  <button type="button" disabled={form.specs.length >= 24} onClick={() => setForm((prev) => ({ ...prev, specs: [...prev.specs, { label: "", value: "" }] }))} className="mt-2 inline-flex items-center gap-1.5 py-2 font-mono text-[10px] uppercase disabled:opacity-50" style={{ color: "var(--brand-primary)" }}>
                    <Plus size={13} /> Add specification
                  </button>
                </div>
              </div>
            </details>
            {error ? <p role="alert" className="text-sm" style={{ color: "#fda4af" }}>{error}</p> : null}
          </div>

          <div className="sticky bottom-0 grid grid-cols-2 gap-2 border-t p-4 sm:flex sm:flex-wrap sm:items-center sm:justify-end sm:px-6" style={{ backgroundColor: "var(--brand-bg)", borderColor: "color-mix(in srgb, var(--brand-ink) 10%, transparent)" }}>
            <button type="button" disabled={busy} onClick={() => onOpenChange(false)} className="btn-ghost-brand !px-4 !py-2.5 disabled:opacity-50">Cancel</button>
            {!product?.id ? (
              <button type="button" disabled={busy || !form.name.trim()} onClick={() => submit(true)} className="btn-ghost-brand !px-4 !py-2.5 disabled:opacity-50">Save & add another</button>
            ) : null}
            <button type="submit" disabled={busy || !form.name.trim()} className={"btn-brand !px-5 !py-2.5 disabled:opacity-50 " + (!product?.id ? "col-span-2 sm:col-span-1" : "")}>
              {saving ? <Loader2 size={13} className="animate-spin" /> : null}
              {uploading ? "Uploading photos…" : saving ? "Saving…" : product?.id ? "Save changes" : "Add product"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

import { useRef, useState } from "react";
import { Loader2, Upload, X } from "lucide-react";
import { uploadImage } from "@/lib/server-fns";
import { shrinkImage } from "@/components/admin/ImageUpload";
import ProductImage from "@/components/site/ProductImage";

const MAX_IMAGES = 8;

export default function ProductImages({ images, onChange, onBusyChange, category, disabled = false }) {
  const input = useRef(null);
  const busyRef = useRef(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [dragging, setDragging] = useState(false);
  const [errors, setErrors] = useState([]);

  const add = async (fileList) => {
    if (busyRef.current || disabled) return;
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const room = MAX_IMAGES - images.length;
    const problems = [];
    if (files.length > room) problems.push("A product can have up to 8 photos. Extra photos were skipped.");
    const selected = files.slice(0, Math.max(0, room));
    if (!selected.length) {
      setErrors(problems);
      return;
    }
    busyRef.current = true;
    setBusy(true);
    onBusyChange(true);
    setErrors([]);
    let next = [...images];
    try {
      for (let i = 0; i < selected.length; i++) {
        const file = selected[i];
        setProgress("Uploading photo " + (i + 1) + " of " + selected.length + "…");
        try {
          if (!file.type.startsWith("image/")) throw new Error("Choose an image file.");
          if (file.size > 25 * 1024 * 1024) throw new Error("Choose an image under 25 MB.");
          const prepared = await shrinkImage(file);
          if (prepared.size > 4 * 1024 * 1024) throw new Error("Choose an image under 4 MB after resizing.");
          const form = new FormData();
          form.append("file", prepared);
          form.append("token", window.sessionStorage.getItem("cn_admin_token") || "");
          const res = await uploadImage({ data: form });
          if (!res?.ok) throw new Error(res?.error || "Upload failed. Try again.");
          if (!next.includes(res.file_url)) next = [...next, res.file_url];
          onChange(next);
        } catch (error) {
          problems.push(file.name + ": " + (error?.message || "Upload failed. Try again."));
        }
      }
    } finally {
      busyRef.current = false;
      setBusy(false);
      onBusyChange(false);
      setProgress("");
      setErrors(problems);
      if (input.current) input.current.value = "";
    }
  };

  const locked = busy || disabled;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase" style={{ letterSpacing: "0.16em", color: "var(--brand-muted)" }}>Product photos (optional)</span>
        <span className="text-[11px]" style={{ color: "var(--brand-muted)" }}>{images.length} / {MAX_IMAGES}</span>
      </div>
      <div
        onDragOver={(event) => { event.preventDefault(); if (!locked) setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          add(event.dataTransfer.files);
        }}
        className="border border-dashed p-4 text-center transition-colors"
        style={{
          borderRadius: "var(--brand-radius)",
          borderColor: dragging ? "var(--brand-primary)" : "color-mix(in srgb, var(--brand-ink) 25%, transparent)",
          backgroundColor: dragging ? "color-mix(in srgb, var(--brand-primary) 10%, transparent)" : "color-mix(in srgb, var(--brand-ink) 3%, transparent)",
        }}
      >
        <input
          ref={input}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          tabIndex={-1}
          aria-label="Upload product photos"
          disabled={locked || images.length >= MAX_IMAGES}
          onChange={(event) => add(event.target.files)}
        />
        <button
          type="button"
          disabled={locked || images.length >= MAX_IMAGES}
          onClick={() => input.current?.click()}
          className="inline-flex min-h-10 items-center justify-center gap-2 px-3 py-2 text-sm disabled:opacity-50"
          style={{ color: "var(--brand-primary)" }}
        >
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
          {busy ? progress : images.length ? "Add more photos" : "Choose photos or drag them here"}
        </button>
        <p className="mt-1 text-[11px]" style={{ color: "var(--brand-muted)" }}>
          Up to 8 photos. The first photo is the cover. Without a photo, the shop uses a category image.
        </p>
      </div>
      {images.length ? (
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {images.map((url, index) => (
            <div key={url} className="min-w-0 overflow-hidden border" style={{ borderColor: index === 0 ? "var(--brand-primary)" : "color-mix(in srgb, var(--brand-ink) 14%, transparent)", borderRadius: "var(--brand-radius)" }}>
              <div className="relative aspect-square" style={{ backgroundColor: "var(--brand-surface)" }}>
                <ProductImage src={url} category={category} alt={"Product photo " + (index + 1)} className="h-full w-full object-contain" />
                <button
                  type="button"
                  disabled={locked}
                  aria-label={"Remove photo " + (index + 1)}
                  onClick={() => onChange(images.filter((item) => item !== url))}
                  className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-black/75 text-white disabled:opacity-50"
                >
                  <X size={15} />
                </button>
              </div>
              {index === 0 ? (
                <p className="py-2 text-center text-[11px]" style={{ color: "var(--brand-primary)" }}>Cover photo</p>
              ) : (
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => onChange([url, ...images.filter((item) => item !== url)])}
                  className="w-full py-2 text-center text-[11px] hover:underline disabled:opacity-50"
                >
                  Make cover
                </button>
              )}
            </div>
          ))}
        </div>
      ) : null}
      {errors.length ? (
        <div role="alert" className="mt-2 space-y-1 break-words text-xs" style={{ color: "#fda4af" }}>
          {errors.map((error, i) => <p key={i}>{error}</p>)}
        </div>
      ) : null}
    </div>
  );
}

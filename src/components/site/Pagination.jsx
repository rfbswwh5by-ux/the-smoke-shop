import { useState } from "react";

export default function Pagination({ page = 1, pages = 1, total = 0, pageSize = 24, onChange, disabled = false }) {
  const [jump, setJump] = useState("");
  if (total <= pageSize && pages <= 1) return null;
  const button = "min-h-10 border px-3 py-2 font-mono text-[11px] uppercase transition-colors enabled:hover:border-[var(--brand-primary)] disabled:cursor-not-allowed disabled:opacity-40";
  const style = { borderColor: "color-mix(in srgb, var(--brand-ink) 18%, transparent)", borderRadius: "var(--brand-radius)" };
  const go = (next) => {
    setJump("");
    onChange(Math.min(pages, Math.max(1, next)));
  };
  return (
    <nav aria-label="Product pages" className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t pt-5 text-[13px]" style={{ borderColor: "color-mix(in srgb, var(--brand-ink) 12%, transparent)" }}>
      <p style={{ color: "var(--brand-muted)" }}>
        {total ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, total)} of {total} products
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={button} style={style} disabled={disabled || page <= 1} onClick={() => go(1)}>First</button>
        <button type="button" className={button} style={style} disabled={disabled || page <= 1} onClick={() => go(page - 1)}>Previous</button>
        <span aria-live="polite">Page {page} of {pages}</span>
        <button type="button" className={button} style={style} disabled={disabled || page >= pages} onClick={() => go(page + 1)}>Next</button>
        <button type="button" className={button} style={style} disabled={disabled || page >= pages} onClick={() => go(pages)}>Last</button>
        <form
          className="flex items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const n = Number(jump);
            if (Number.isInteger(n) && n >= 1 && n <= pages) go(n);
          }}
        >
          <input
            type="number"
            min="1"
            max={pages}
            value={jump}
            onChange={(event) => setJump(event.target.value)}
            aria-label="Go to page"
            placeholder="Page"
            className="min-h-10 w-20 border bg-transparent px-2 py-2"
            style={style}
          />
          <button type="submit" className={button} style={style} disabled={disabled || !jump}>Go</button>
        </form>
      </div>
    </nav>
  );
}

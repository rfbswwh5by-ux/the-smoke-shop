export default function PageHeader({ eyebrow, title, description, children }) {
  return (
    <section className="border-b px-4 pb-8 pt-24 sm:px-6 sm:pb-12 sm:pt-32 lg:px-10 lg:pb-14 lg:pt-36" style={{ borderColor: "color-mix(in srgb, var(--brand-ink) 10%, transparent)" }}>
      <div className="mx-auto max-w-[1400px]">
        {eyebrow ? <p className="eyebrow fade-up">{eyebrow}</p> : null}
        <h1 className="fade-up mt-4 max-w-4xl break-words text-[clamp(2.1rem,5vw,4.5rem)] font-medium leading-[1.02]">
          {title}
        </h1>
        {description ? (
          <p className="fade-up mt-4 max-w-2xl text-base leading-relaxed" style={{ color: "var(--brand-muted)" }}>
            {description}
          </p>
        ) : null}
        {children}
      </div>
    </section>
  );
}
export default function PageHeader({ eyebrow, title, description }) {
  return (
    <div className="px-10 pt-10 pb-6 border-b border-ink/10">
      {eyebrow && (
        <span className="font-mono text-gold-dim text-xs uppercase tracking-[0.2em]">
          {eyebrow}
        </span>
      )}
      <h2 className="font-display text-ink text-3xl mt-2">{title}</h2>
      {description && (
        <p className="text-slate text-sm mt-2 max-w-xl">{description}</p>
      )}
    </div>
  );
}

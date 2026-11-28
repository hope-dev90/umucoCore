/** Shared title + subtitle block for landing sections. */
export default function SectionHeading({ title, subtitle, align = 'left', kicker, className = '' }) {
  const centered = align === 'center';
  return (
    <div className={`${centered ? 'mx-auto flex flex-col items-center text-center' : 'text-left'} max-w-2xl ${className}`}>
      {kicker}
      <h2 className="mb-2 text-2xl font-extrabold tracking-tight text-brand sm:mb-4 sm:text-3xl md:text-4xl">{title}</h2>
      {subtitle && <p className="text-sm leading-relaxed text-brand-muted md:text-base">{subtitle}</p>}
    </div>
  );
}

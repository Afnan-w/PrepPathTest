import { clsx } from 'clsx';
import type { ReactNode } from 'react';

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <div
      className={clsx('opacity-0', className)}
      data-reveal
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'forwards' }}
    >
      {children}
    </div>
  );
}

export function PillButton({
  href,
  children,
  variant = 'primary',
  className,
  onClick,
}: {
  href?: string;
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  className?: string;
  onClick?: () => void;
}) {
  const base =
    'inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pp-teal)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--pp-cream)]';
  const styles = {
    primary:
      'rounded-[var(--pp-radius-pill)] bg-[var(--pp-ink)] text-white hover:bg-[var(--pp-teal-dark)]',
    secondary:
      'rounded-[var(--pp-radius-pill)] border border-[var(--pp-line)] bg-white/70 text-[var(--pp-ink)] hover:bg-white',
    ghost: 'rounded-[var(--pp-radius-pill)] text-[var(--pp-ink)] hover:bg-white/60',
  };
  const cn = clsx(base, styles[variant], className);
  if (href) {
    return (
      <a href={href} className={cn}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cn}>
      {children}
    </button>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  italic,
  body,
  align = 'center',
}: {
  eyebrow: string;
  title: string;
  italic?: string;
  body: string;
  align?: 'center' | 'left';
}) {
  return (
    <div className={clsx('max-w-3xl', align === 'center' ? 'mx-auto text-center' : '')}>
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--pp-teal)]">{eyebrow}</p>
      <h2 className="mt-4 text-4xl leading-[1.05] tracking-tight text-[var(--pp-ink)] sm:text-5xl">
        {title} {italic ? <em className="font-normal italic text-[var(--pp-teal-dark)]">{italic}</em> : null}
      </h2>
      <p className="mt-4 text-base leading-relaxed text-[var(--pp-muted)] sm:text-lg">{body}</p>
    </div>
  );
}

import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

const buttonVariants: Record<Variant, string> = {
  primary:
    'bg-brand-700 text-white shadow-xs hover:bg-brand-800 hover:shadow-sm dark:bg-brand-600 dark:hover:bg-brand-500',
  secondary:
    'border border-line bg-white text-ink hover:border-brand-300 hover:bg-cream dark:border-white/15 dark:bg-white/5 dark:text-cream dark:hover:border-brand-500/60 dark:hover:bg-white/10',
  ghost:
    'text-ink/70 hover:bg-cream-deep hover:text-ink dark:text-cream/70 dark:hover:bg-white/10 dark:hover:text-cream',
  danger: 'bg-red-600 text-white shadow-xs hover:bg-red-700',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50',
        size === 'sm' && 'px-3 py-1.5 text-xs',
        size === 'md' && 'px-4 py-2 text-sm',
        size === 'lg' && 'px-6 py-3 text-base',
        buttonVariants[variant],
        className,
      )}
      {...props}
    />
  );
}

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-card border border-line bg-white shadow-card dark:border-white/10 dark:bg-dark-soft',
        className,
      )}
      {...props}
    />
  );
}

export function Badge({
  children,
  tone = 'brand',
  className,
}: {
  children: ReactNode;
  tone?: 'brand' | 'slate' | 'amber' | 'red' | 'green';
  className?: string;
}) {
  const tones = {
    brand: 'bg-brand-50 text-brand-800 dark:bg-brand-900/40 dark:text-brand-100',
    slate: 'bg-cream-deep text-ink/70 dark:bg-white/10 dark:text-cream/75',
    amber: 'bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200',
    red: 'bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-200',
    green: 'bg-green-100 text-green-800 dark:bg-green-500/15 dark:text-green-200',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const fieldClass =
  'w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink placeholder:text-muted/70 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 dark:border-white/15 dark:bg-white/5 dark:text-cream dark:placeholder:text-cream/40';

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(fieldClass, className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(fieldClass, 'min-h-28 resize-y', className)} {...props} />;
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(fieldClass, className)} {...props} />;
}

export function Checkbox({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input type="checkbox" className="h-4 w-4 accent-brand-600" {...props} />
      <span>{label}</span>
    </label>
  );
}

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  const safe = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn(
        'h-2 w-full overflow-hidden rounded-full bg-cream-deep dark:bg-white/10',
        className,
      )}
      role="progressbar"
      aria-valuenow={Math.round(safe)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${safe}%` }} />
    </div>
  );
}

export function Dialog({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        className="absolute inset-0 bg-dark/70 backdrop-blur-xs"
        aria-label="Close dialog"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-auto rounded-card border border-line bg-cream p-5 shadow-lift dark:border-white/10 dark:bg-dark-soft"
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-extrabold tracking-tight">{title}</h2>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close">
            <X className="h-4 w-4" />
          </Button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function SectionHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
        {subtitle && (
          <p className="mt-1.5 max-w-2xl text-sm text-muted dark:text-cream/60">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <Card className="p-8 text-center">
      <p className="font-display text-lg font-bold">{title}</p>
      <p className="mt-1 text-sm text-muted dark:text-cream/60">{body}</p>
    </Card>
  );
}

export function Spinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div
      className="flex items-center gap-2 text-sm text-muted dark:text-cream/60"
      role="status"
    >
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-cream-deep border-t-brand-600 dark:border-white/15 dark:border-t-brand-500" />
      {label}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <Card className="p-5">
      <p className="font-accent text-[10px] font-bold uppercase tracking-[0.18em] text-muted dark:text-cream/50">
        {label}
      </p>
      <p className="mt-1 font-display text-3xl font-extrabold leading-none">{value}</p>
      {hint && <p className="mt-2 text-xs text-muted dark:text-cream/50">{hint}</p>}
    </Card>
  );
}

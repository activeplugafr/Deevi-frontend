"use client";

import { cn } from "@/lib/cn";
import { initials as toInitials } from "@/lib/format";
import Image from "next/image";

// ---- Card (Level 1 elevation) ---------------------------------------------

export function Card({
  className,
  children,
  as: Tag = "div",
  interactive,
  ...rest
}: React.HTMLAttributes<HTMLElement> & {
  as?: React.ElementType;
  interactive?: boolean;
}) {
  return (
    <Tag
      className={cn(
        "rounded-card border border-line bg-surface shadow-card",
        interactive && "transition hover:border-brand-200 hover:shadow-pop",
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

// ---- Badge / pill ----------------------------------------------------------

export function Badge({
  children,
  className,
  icon,
}: {
  children: React.ReactNode;
  className?: string;
  icon?: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        className,
      )}
    >
      {icon && (
        <span className="inline-flex shrink-0 [&>svg]:size-3.5" aria-hidden>
          {icon}
        </span>
      )}
      {children}
    </span>
  );
}

// ---- Avatar ----------------------------------------------------------------

export function Avatar({
  src,
  firstName,
  lastName,
  size = 40,
  className,
}: {
  src?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  size?: number;
  className?: string;
}) {
  const label = toInitials(firstName, lastName);
  if (src) {
    return (
      <Image
        src={src}
        alt={label}
        width={size}
        height={size}
        className={cn("rounded-full object-cover bg-canvas", className)}
        style={{ width: size, height: size }}
        unoptimized
      />
    );
  }
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-700",
        className,
      )}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      aria-hidden
    >
      {label}
    </span>
  );
}

// ---- VerifiedTick ----------------------------------------------------------

export function VerifiedTick({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      width="16"
      height="16"
      className={cn("inline-block shrink-0 text-brand-600", className)}
      aria-label="Verified"
      role="img"
    >
      <path
        fill="currentColor"
        d="m10 1 2.2 1.6 2.7-.2 1 2.5 2.3 1.4-.6 2.6.6 2.6-2.3 1.4-1 2.5-2.7-.2L10 19l-2.2-1.6-2.7.2-1-2.5-2.3-1.4.6-2.6L1.8 8l2.3-1.4 1-2.5 2.7.2z"
      />
      <path fill="#fff" d="m8.6 12.3-2-2 1-1 1 1 2.9-2.9 1 1z" />
    </svg>
  );
}

/** Full "Verified" pill (blue wash + tick), matching the Stitch verified badge. */
export function VerifiedPill({
  label = "Verified",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <Badge className={cn("bg-brand-50 text-brand-700", className)}>
      <VerifiedTick className="!h-3.5 !w-3.5" />
      {label}
    </Badge>
  );
}

// ---- Field / Input / Textarea / Select ------------------------------------

export function Field({
  label,
  hint,
  error,
  required,
  htmlFor,
  children,
}: {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={htmlFor} className="block text-sm font-medium text-ink">
          {label}
          {required && <span className="text-danger-600"> *</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs text-danger-600">{error}</p>
      ) : hint ? (
        <p className="text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

// 44px controls, 10px radius, brand focus glow (design system inputs spec).
const controlBase =
  "w-full rounded-control border border-line bg-surface px-3.5 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-600 focus:ring-[3px] focus:ring-brand-600/15 disabled:bg-canvas disabled:text-muted";

// Icon slot inside a control. Clicks pass through to the control, except on buttons.
const iconSlot =
  "pointer-events-none absolute top-1/2 flex -translate-y-1/2 items-center text-muted [&>svg]:size-4 [&>button]:pointer-events-auto";

export const Input = ({
  className,
  wrapperClassName,
  invalid,
  leftIcon,
  rightIcon,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  /** Styles the wrapper, which is only rendered when an icon is passed. */
  wrapperClassName?: string;
}) => {
  const input = (
    <input
      className={cn(
        controlBase,
        "h-11",
        !!leftIcon && "pl-10",
        !!rightIcon && "pr-10",
        invalid &&
          "border-danger-600 focus:border-danger-600 focus:ring-danger-600/15",
        className,
      )}
      {...props}
    />
  );

  if (!leftIcon && !rightIcon) return input;

  return (
    <div className={cn("relative w-full", wrapperClassName)}>
      {leftIcon && <span className={cn(iconSlot, "left-3.5")}>{leftIcon}</span>}
      {input}
      {rightIcon && (
        <span className={cn(iconSlot, "right-3.5")}>{rightIcon}</span>
      )}
    </div>
  );
};

export const Textarea = ({
  className,
  invalid,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  invalid?: boolean;
}) => (
  <textarea
    className={cn(
      controlBase,
      "py-2.5 min-h-[96px] resize-y",
      invalid && "border-danger-600",
      className,
    )}
    {...props}
  />
);

export const Select = ({
  className,
  wrapperClassName,
  children,
  leftIcon,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  leftIcon?: React.ReactNode;
  /** Styles the wrapper, which is only rendered when an icon is passed. */
  wrapperClassName?: string;
}) => {
  const select = (
    <select
      className={cn(
        controlBase,
        "h-11 pr-8 appearance-none bg-no-repeat",
        !!leftIcon && "pl-10",
        className,
      )}
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7688' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
        backgroundPosition: "right 10px center",
      }}
      {...props}
    >
      {children}
    </select>
  );

  if (!leftIcon) return select;

  return (
    <div className={cn("relative w-full", wrapperClassName)}>
      <span className={cn(iconSlot, "left-3.5")}>{leftIcon}</span>
      {select}
    </div>
  );
};

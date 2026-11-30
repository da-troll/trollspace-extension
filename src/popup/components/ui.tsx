import { forwardRef } from "react";
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  TextareaHTMLAttributes,
  SelectHTMLAttributes,
  LabelHTMLAttributes,
  ReactNode,
} from "react";

const cn = (...classes: (string | false | null | undefined)[]) =>
  classes.filter(Boolean).join(" ");

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  block?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "primary", block, ...rest },
  ref,
) {
  const base =
    "inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/60";
  const styles = {
    primary: "bg-brand hover:bg-brand-hover text-bg",
    secondary:
      "bg-bg-card hover:bg-bg-border text-fg border border-bg-border",
    ghost:
      "bg-transparent hover:bg-bg-card text-fg-muted hover:text-fg",
  } as const;
  return (
    <button
      ref={ref}
      className={cn(base, styles[variant], block && "w-full", className)}
      {...rest}
    />
  );
});

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...rest }, ref) {
    return (
      <input
        ref={ref}
        className={cn(
          "w-full px-2.5 py-1.5 rounded-md bg-bg-card border border-bg-border text-fg placeholder:text-fg-subtle",
          "focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand/50",
          className,
        )}
        {...rest}
      />
    );
  },
);

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(function Textarea({ className, ...rest }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(
        "w-full px-2.5 py-1.5 rounded-md bg-bg-card border border-bg-border text-fg placeholder:text-fg-subtle resize-y min-h-[72px]",
        "focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand/50 font-mono",
        className,
      )}
      {...rest}
    />
  );
});

export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement>
>(function Select({ className, children, ...rest }, ref) {
  return (
    <select
      ref={ref}
      className={cn(
        "w-full px-2 py-1.5 rounded-md bg-bg-card border border-bg-border text-fg",
        "focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand/50",
        className,
      )}
      {...rest}
    >
      {children}
    </select>
  );
});

export function Label({
  className,
  children,
  ...rest
}: LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("block text-xs font-medium text-fg-muted mb-1", className)}
      {...rest}
    >
      {children}
    </label>
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div className="mb-2.5">
      <Label>{label}</Label>
      {children}
      {hint && <p className="mt-1 text-[11px] text-fg-subtle">{hint}</p>}
    </div>
  );
}

export function Banner({
  variant,
  children,
}: {
  variant: "error" | "success" | "info" | "warning";
  children: ReactNode;
}) {
  const styles = {
    error: "bg-red-900/30 border-red-800 text-red-200",
    success: "bg-green-900/30 border-green-800 text-green-200",
    info: "bg-blue-900/30 border-blue-800 text-blue-200",
    warning: "bg-amber-900/30 border-amber-700 text-amber-200",
  } as const;
  return (
    <div className={cn("px-2.5 py-1.5 rounded-md border text-xs", styles[variant])}>
      {children}
    </div>
  );
}

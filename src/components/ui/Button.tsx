import { Link, type LinkProps } from "react-router-dom";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost";

const base =
  "inline-flex items-center justify-center gap-2 rounded px-4 h-10 text-body-md font-semibold transition-colors duration-120 ease-out disabled:opacity-50 disabled:pointer-events-none";

const variants: Record<Variant, string> = {
  primary: "bg-primary-container text-primary-on hover:bg-primary",
  secondary: "border border-outline-variant bg-surface-lowest text-on-surface hover:bg-surface-low",
  ghost: "text-primary hover:bg-surface-low",
};

interface Common {
  variant?: Variant;
  className?: string;
}

export function Button({ variant = "primary", className, ...props }: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={cn(base, variants[variant], className)} {...props} />;
}

export function LinkButton({ variant = "primary", className, ...props }: Common & LinkProps) {
  return <Link className={cn(base, variants[variant], className)} {...props} />;
}

import { forwardRef } from "react";

const buttonVariants = {
  default:
    "bg-blue-600 text-white shadow-sm hover:bg-blue-700 focus-visible:ring-blue-500",
  outline:
    "border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50 focus-visible:ring-blue-500",
  ghost: "text-slate-600 hover:bg-slate-100 focus-visible:ring-blue-500",
};

const buttonSizes = {
  default: "h-10 px-4 py-2",
  sm: "h-9 px-3 text-xs",
  icon: "h-9 w-9 p-0",
};

export const Button = forwardRef(function Button(
  { variant = "default", size = "default", className = "", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ${buttonVariants[variant]} ${buttonSizes[size]} ${className}`}
      {...props}
    />
  );
});

export function Card({ className = "", ...props }) {
  return (
    <section
      className={`rounded-2xl border border-slate-200/80 bg-white shadow-card ${className}`}
      {...props}
    />
  );
}

export function Separator({ className = "", ...props }) {
  return (
    <div
      role="separator"
      className={`h-px w-full shrink-0 bg-slate-100 ${className}`}
      {...props}
    />
  );
}

"use client";

import * as React from "react";

const sizeStyles = {
  default: "h-10 px-4 text-sm",
  sm: "h-8 px-3 text-xs",
  lg: "h-11 px-6 text-base",
  icon: "h-10 w-10",
} as const;

const variantStyles = {
  default:
    "bg-indigo-600 text-white border border-indigo-500 shadow-lg shadow-indigo-500/20 hover:bg-indigo-700",
  ghost:
    "bg-transparent text-foreground/80 border border-transparent hover:bg-neutral-800/10 dark:hover:bg-neutral-200/10",
  outline:
    "bg-transparent text-indigo-400 border border-indigo-500/80 hover:bg-indigo-500/10",
  secondary:
    "bg-neutral-800 text-neutral-100 border border-neutral-700 hover:bg-neutral-700",
  destructive:
    "bg-rose-600 text-white border border-rose-500 hover:bg-rose-700",
  llm: "bg-purple-600 text-white border border-purple-500 shadow-lg shadow-purple-500/25 hover:bg-purple-700",
} as const;

type Variant = keyof typeof variantStyles;
type Size = keyof typeof sizeStyles;

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className = "", variant = "default", size = "default", ...props },
    ref
  ) => (
    <button
      ref={ref}
      className={`inline-flex items-center justify-center rounded-xl font-medium transition-all duration-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/40 disabled:opacity-50 disabled:cursor-not-allowed ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    />
  )
);
Button.displayName = "Button";

export { Button };

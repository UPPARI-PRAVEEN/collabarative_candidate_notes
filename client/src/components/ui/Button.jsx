import React from "react";
import clsx from "clsx";

export default function Button({ as: Comp = "button", className, variant="default", size="md", ...props }) {
  const base = "inline-flex items-center justify-center rounded-2xl font-medium transition-shadow focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:pointer-events-none shadow-soft";
  const variants = {
    default: "bg-primary text-primary-foreground hover:opacity-95",
    secondary: "bg-secondary text-secondary-foreground hover:opacity-95",
    ghost: "bg-transparent hover:bg-accent",
    destructive: "bg-destructive text-destructive-foreground hover:opacity-95"
  };
  const sizes = {
    sm: "h-9 px-4 text-sm",
    md: "h-10 px-5 text-sm",
    lg: "h-11 px-6 text-base"
  };
  return <Comp className={clsx(base, variants[variant], sizes[size], className)} {...props} />;
}

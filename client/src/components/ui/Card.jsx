import React from "react";
import clsx from "clsx";

export function Card({ className, children }) {
  return <div className={clsx("bg-card text-card-foreground rounded-2xl border shadow-soft", className)}>{children}</div>;
}
export function CardHeader({ className, children }) {
  return <div className={clsx("p-5 border-b", className)}>{children}</div>;
}
export function CardTitle({ className, children }) {
  return <h3 className={clsx("text-lg font-semibold", className)}>{children}</h3>;
}
export function CardContent({ className, children }) {
  return <div className={clsx("p-5", className)}>{children}</div>;
}

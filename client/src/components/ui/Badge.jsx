import React from "react";
import clsx from "clsx";

export default function Badge({ className, children }) {
  return (
    <span className={clsx("inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium", className)}>
      {children}
    </span>
  );
}

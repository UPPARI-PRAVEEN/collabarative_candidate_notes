import React from "react";
import clsx from "clsx";

export default function Input({ className, ...props }) {
  return (
    <input
      className={clsx(
        "w-full h-10 px-3 rounded-xl border bg-white outline-none",
        "placeholder:text-muted-foreground/70",
        "focus:ring-2 focus:ring-ring focus:border-transparent",
        className
      )}
      {...props}
    />
  );
}

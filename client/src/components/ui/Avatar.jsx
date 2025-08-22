import React from "react";

export default function Avatar({ name = "", size = 32 }) {
  const initials = name?.trim()?.split(" ").slice(0,2).map(s => s[0]?.toUpperCase()).join("") || "U";
  return (
    <div
      className="rounded-full bg-muted text-foreground/90 grid place-items-center"
      style={{ width: size, height: size, fontSize: Math.max(12, Math.floor(size/2.6)) }}
      title={name}
    >
      {initials}
    </div>
  );
}

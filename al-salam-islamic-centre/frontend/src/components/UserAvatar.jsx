import React, { useState } from "react";

const DEFAULT_AVATAR =
  "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=400&h=400&fit=crop&crop=faces";

/** Avatar with image fallback to initials when src is missing/broken. */
export default function UserAvatar({
  src,
  name = "",
  className = "w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm",
  alt = "User Avatar",
  "data-testid": testId = "header-avatar",
}) {
  const [failed, setFailed] = useState(false);
  const initials = (name || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "?";

  if (!src || failed) {
    return (
      <span
        data-testid={testId}
        aria-label={alt}
        className={`${className} inline-flex items-center justify-center bg-brand-green/50 text-brand-dark font-semibold text-sm`}
      >
        {initials}
      </span>
    );
  }

  return (
    <img
      alt={alt}
      data-testid={testId}
      src={src || DEFAULT_AVATAR}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

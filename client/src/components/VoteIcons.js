import React from "react";

export function UpvoteIcon({ className, size = 16 }) {
  return (
    <svg
      viewBox="0 0 20 20"
      width={size}
      height={size}
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M10 3.5l6.5 7h-4.2v6.5h-4.6v-6.5H3.5L10 3.5z" />
    </svg>
  );
}

export function DownvoteIcon({ className, size = 16 }) {
  return (
    <svg
      viewBox="0 0 20 20"
      width={size}
      height={size}
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M10 16.5l-6.5-7h4.2V3h4.6v6.5h4.2L10 16.5z" />
    </svg>
  );
}

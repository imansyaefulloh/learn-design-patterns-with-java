/** An L of solid code, and one part that can be swapped. The browser tab icon is the same drawing. */
export function Logo({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={`logo shrink-0 ${className}`}>
      <path d="M4 2h5a2 2 0 0 1 2 2v6.5A10.5 10.5 0 0 0 21.5 21H28a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="currentColor" />
      <rect x="14" y="2" width="16" height="16" rx="8" className="logo-part" />
    </svg>
  );
}

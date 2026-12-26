/** The same mark as the browser tab icon. */
export function Logo({ arrow = "stroke-amber" }: { arrow?: string }) {
  return (
    <svg viewBox="6 7 22 18" aria-hidden className="h-5 w-auto" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 10h7M8 16h4M8 22h7" stroke="currentColor" strokeOpacity="0.6" strokeWidth="2.5" />
      <path d="M19 10l6 6-6 6" className={arrow} strokeWidth="3" />
    </svg>
  );
}

import { Check } from "lucide-react";
import { Link } from "react-router";
import type { Pattern } from "@/features/lesson/patterns";

export function PatternCard({ pattern, available, done }: { pattern: Pattern; available: boolean; done: boolean }) {
  const text = (
    <>
      <span className="flex items-center justify-between gap-3">
        <span className="font-semibold">{pattern.title}</span>
        {done && (
          <span className="flex items-center gap-1 text-sm font-medium">
            <Check aria-hidden className="size-4" /> Done
          </span>
        )}
        {!available && <span className="shrink-0 text-xs text-muted-foreground">Coming soon</span>}
      </span>
      <span className="mt-1 block text-sm leading-snug text-muted-foreground">{pattern.summary}</span>
    </>
  );
  return (
    <li>
      {available ? (
        <Link to={`/patterns/${pattern.slug}`} className="block rounded-md border bg-card px-4 py-3 transition-colors hover:border-foreground">
          {text}
        </Link>
      ) : (
        <div className="px-4 py-3">{text}</div>
      )}
    </li>
  );
}

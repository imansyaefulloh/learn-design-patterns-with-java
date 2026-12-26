import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { Logo } from "@/components/Logo";
import { availableSlugs } from "./lessons";
import { neighbors, type Pattern } from "./patterns";

const step = "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-on-dark-muted hover:bg-editor hover:text-white";

export function LessonHeader({ pattern }: { pattern: Pattern }) {
  const { previous, next } = neighbors(pattern.slug, availableSlugs);
  return (
    <header className="flex items-center justify-between gap-4 border-b border-editor-line bg-editor-deep py-2 pr-3 pl-6 text-sm font-medium text-on-dark dark-area">
      <Link to="/" className="flex items-center gap-2.5 rounded-md py-1.5 hover:text-white">
        <Logo /> All patterns
      </Link>
      <nav aria-label="Lessons" className="flex gap-1">
        {previous && (
          <Link to={`/patterns/${previous.slug}`} aria-label={`Previous lesson: ${previous.title}`} className={step}>
            <ArrowLeft aria-hidden className="size-4" /> <span className="hidden sm:inline">{previous.title}</span>
          </Link>
        )}
        {next && (
          <Link to={`/patterns/${next.slug}`} aria-label={`Next lesson: ${next.title}`} className={step}>
            <span className="hidden sm:inline">{next.title}</span> <ArrowRight aria-hidden className="size-4" />
          </Link>
        )}
      </nav>
    </header>
  );
}

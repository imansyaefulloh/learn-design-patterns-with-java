import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { availableSlugs } from "./lessons";
import { neighbors, type Pattern } from "./patterns";

const step = "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-on-dark-muted hover:bg-editor hover:text-white";

export function LessonHeader({ pattern }: { pattern: Pattern }) {
  const { previous, next } = neighbors(pattern.slug, availableSlugs);
  return (
    <SiteHeader>
      <nav aria-label="Lessons" className="ml-auto flex sm:gap-1">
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
    </SiteHeader>
  );
}

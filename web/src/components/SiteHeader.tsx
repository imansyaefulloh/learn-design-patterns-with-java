import type { ReactNode } from "react";
import { Link, NavLink } from "react-router";
import { Logo } from "./Logo";

const link = "rounded-md px-2.5 py-1.5 text-on-dark-muted hover:bg-editor hover:text-white aria-[current]:text-white";

/** The top of every page except the home page. */
export function SiteHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="flex items-center gap-1 border-b border-editor-line bg-editor-deep py-2 pr-3 pl-6 text-sm font-medium text-on-dark dark-area sm:gap-2">
      <Link to="/" className="flex items-center gap-2.5 rounded-md py-1.5 whitespace-nowrap hover:text-white">
        <Logo /> All patterns
      </Link>
      <nav aria-label="Main" className="flex sm:ml-3 sm:gap-1">
        <NavLink to="/practice" className={link}>Practice</NavLink>
        {/* Lessons need the room on phones, and link to it from their diagram. */}
        <NavLink to="/diagrams" className={`${link} ${children ? "max-sm:hidden" : ""}`}>Diagrams</NavLink>
      </nav>
      {children}
    </header>
  );
}

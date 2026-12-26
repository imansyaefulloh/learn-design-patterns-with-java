import { Link } from "react-router";
import { SiteHeader } from "@/components/SiteHeader";

export function NotFoundPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-xl px-6 py-24">
        <title>Page not found | Learn Design Patterns with Java</title>
        <h1 className="text-3xl font-semibold">Page not found</h1>
        <p className="mt-3 text-muted-foreground">There's no pattern at this address. It may have been mistyped.</p>
        <Link to="/" className="mt-6 inline-block font-medium underline underline-offset-4">
          See all patterns
        </Link>
      </main>
    </>
  );
}

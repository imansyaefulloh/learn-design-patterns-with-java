import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router";
import { CatalogPage } from "@/pages/CatalogPage";
import { NotFoundPage } from "@/pages/NotFoundPage";

// Loaded separately, so the catalog doesn't download the code editor.
const LessonPage = lazy(() => import("@/pages/LessonPage"));

export function App() {
  return (
    <Suspense fallback={<p className="p-6 text-muted-foreground">Loading…</p>}>
      <Routes>
        <Route path="/" element={<CatalogPage />} />
        <Route path="/patterns/:slug/:example?" element={<LessonPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

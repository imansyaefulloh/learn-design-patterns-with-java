import { useEffect, useEffectEvent, useRef, useState, type SyntheticEvent } from "react";
import { flushSync } from "react-dom";
import { Route, Routes, useLocation, useNavigationType, type Location } from "react-router";
import { crossFade } from "@/lib/crossFade";
import { CatalogPage } from "@/pages/CatalogPage";
import { DiagramGuidePage } from "@/pages/DiagramGuidePage";
import { LessonPage } from "@/pages/LessonPage";
import { LessonLoader } from "@/pages/lessonLoader";
import { NotFoundPage } from "@/pages/NotFoundPage";

const EXAMPLES = 'nav[aria-label="Examples"]';

export function App() {
  const [loader] = useState(() => new LessonLoader());
  const { shown, switching } = useShownLocation(loader);

  /** Starts loading a page when the pointer or the keyboard reaches a link to it. */
  function preload({ target }: SyntheticEvent) {
    const link = (target as Element).closest<HTMLAnchorElement>('a[href^="/patterns/"], a[href^="/practice"]');
    if (link) void loader.prepare(link.pathname);
  }

  if (!shown) return <p className="p-6 text-muted-foreground">Loading…</p>;
  return (
    <div
      aria-busy={switching}
      onPointerOver={preload}
      onFocus={preload}
      className="transition-opacity aria-busy:opacity-60 aria-busy:delay-300"
    >
      <Routes location={shown}>
        <Route path="/" element={<CatalogPage />} />
        <Route path="/patterns/:slug/:example?" element={<LessonPage loader={loader} />} />
        <Route path="/practice/:number?" element={loader.Practice ? <loader.Practice /> : <LoadingFailed />} />
        <Route path="/diagrams" element={<DiagramGuidePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  );
}

const LoadingFailed = () => (
  <main className="p-6">
    <h1 className="text-xl font-semibold">Practice</h1>
    <p className="mt-2">The questions couldn't be loaded. Check your connection and reload the page.</p>
  </main>
);

/** Follows the address, but stays on the current page until the next one is ready. */
function useShownLocation(loader: LessonLoader) {
  const location = useLocation();
  const navigation = useNavigationType();
  const [shown, setShown] = useState<Location | undefined>(() => (loader.isReady(location.pathname) ? location : undefined));
  /** How far each visited page was scrolled, for the way back. */
  const scrolled = useRef(new Map<string, number>());

  const show = useEffectEvent((isCurrent: () => boolean) => {
    if (!shown || shown.pathname === location.pathname) {
      setShown(location);
      return;
    }
    crossFade(() => {
      if (!isCurrent()) return;
      scrolled.current.set(shown.key, window.scrollY);
      const choseExample = document.activeElement?.closest(EXAMPLES) != null;

      flushSync(() => setShown(location));

      const top = navigation === "POP" ? (scrolled.current.get(location.key) ?? 0) : 0;
      window.scrollTo({ top, behavior: "instant" });
      if (choseExample) document.querySelector<HTMLElement>(`${EXAMPLES} [aria-current]`)?.focus({ preventScroll: true });
    });
  });

  useEffect(() => {
    let current = true;
    void loader.prepare(location.pathname).then(() => current && show(() => current));
    return () => {
      current = false;
    };
  }, [loader, location]);

  return { shown, switching: shown !== undefined && shown.pathname !== location.pathname };
}

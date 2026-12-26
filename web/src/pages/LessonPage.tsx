import { useParams } from "react-router";
import { findPattern } from "@/features/lesson/patterns";
import { NotFoundPage } from "./NotFoundPage";

export default function LessonPage() {
  const pattern = findPattern(useParams().slug);
  if (!pattern) return <NotFoundPage />;
  return <h1>{pattern.title}</h1>;
}

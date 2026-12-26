import { Play } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { CodeEditor } from "./CodeEditor";
import { Explanation } from "./Explanation";
import { FileTabs, tabId } from "./FileTabs";
import { LessonLayout } from "./LessonLayout";
import type { Lesson } from "./lessons";
import { OutputPane } from "./OutputPane";
import { useRun } from "./useRun";
import { useWorkspace } from "./useWorkspace";

export function LessonView({ lesson, title }: { lesson: Lesson; title: string }) {
  const { files, edit } = useWorkspace(lesson);
  const [active, setActive] = useState("Main.java");
  const { state, run } = useRun();
  const running = state.kind === "running";
  const file = files.find((candidate) => candidate.name === active);

  const code = (
    <div className="flex h-full flex-col bg-editor">
      <FileTabs files={files} active={active} onSelect={setActive} />
      <div id="editor-panel" role="tabpanel" aria-labelledby={tabId(active)} className="min-h-0 flex-1">
        {file && (
          <CodeEditor
            key={file.name}
            value={file.content}
            readOnly={false}
            label={file.name}
            describedBy="editor-help"
            onChange={(content) => edit(file.name, content)}
            onRun={() => void run(files, "yours")}
          />
        )}
      </div>
      <p id="editor-help" className="px-3 py-1 text-xs text-[#b4c3d6]">
        Ctrl/Cmd+Enter runs the code. To leave the editor by keyboard, press Esc, then Tab.
      </p>
    </div>
  );

  const actions = (
    <div className="flex items-center gap-2 border-b bg-card px-4 py-2">
      <Button size="sm" disabled={running} onClick={() => void run(files, "yours")}>
        <Play aria-hidden />
        {running ? "Running…" : "Run"}
      </Button>
    </div>
  );

  return (
    <div className="flex flex-col lg:h-dvh">
      <header className="flex items-center gap-4 border-b bg-card px-6 py-2.5">
        <Link to="/" className="text-sm underline underline-offset-4">
          All patterns
        </Link>
        <h1 className="text-base font-semibold">{title}</h1>
      </header>
      <main className="flex min-h-0 flex-1 flex-col">
        <LessonLayout
          explanation={<Explanation lesson={lesson} />}
          code={code}
          actions={actions}
          output={<OutputPane state={state} />}
        />
      </main>
    </div>
  );
}

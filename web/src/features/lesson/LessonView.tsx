import { useState } from "react";
import { Link } from "react-router";
import { CodePane } from "./CodePane";
import { Explanation } from "./Explanation";
import { LessonActions } from "./LessonActions";
import { LessonLayout } from "./LessonLayout";
import type { Lesson } from "./lessons";
import { StorageNotice, UpdateNotice } from "./Notices";
import { OutputPane } from "./OutputPane";
import { useRun, type Source } from "./useRun";
import { useWorkspace } from "./useWorkspace";

export function LessonView({ lesson, title }: { lesson: Lesson; title: string }) {
  const workspace = useWorkspace(lesson);
  const [source, setSource] = useState<Source>("yours");
  const { state, run } = useRun();
  const files = source === "yours" ? workspace.files : lesson.solution;
  const runShown = () => void run(files, source);

  return (
    <div className="flex flex-col lg:h-dvh">
      <header className="flex items-center gap-4 border-b bg-card px-6 py-2.5">
        <Link to="/" className="text-sm underline underline-offset-4">
          All patterns
        </Link>
        <h1 className="text-base font-semibold">{title}</h1>
      </header>
      {!workspace.canSave && <StorageNotice />}
      {workspace.outdated && <UpdateNotice onReset={workspace.reset} onKeep={workspace.keepCode} />}
      <main className="flex min-h-0 flex-1 flex-col">
        <LessonLayout
          explanation={<Explanation lesson={lesson} />}
          code={
            <CodePane
              source={source}
              files={files}
              onSourceChange={setSource}
              onEdit={workspace.edit}
              onAdd={workspace.add}
              onRemove={workspace.remove}
              onRun={runShown}
            />
          }
          actions={
            <LessonActions
              running={state.kind === "running"}
              done={workspace.done}
              onRun={runShown}
              onReset={() => {
                workspace.reset();
                setSource("yours");
              }}
              onToggleDone={workspace.toggleDone}
            />
          }
          output={<OutputPane state={state} />}
        />
      </main>
    </div>
  );
}

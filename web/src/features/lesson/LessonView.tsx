import { useState } from "react";
import { CodePane } from "./CodePane";
import { DoneBar } from "./DoneBar";
import { Explanation } from "./Explanation";
import { LessonActions } from "./LessonActions";
import { LessonHeader } from "./LessonHeader";
import { LessonLayout } from "./LessonLayout";
import type { Lesson } from "./lessons";
import { StorageNotice, UpdateNotice } from "./Notices";
import { OutputPane } from "./OutputPane";
import type { Pattern } from "./patterns";
import { useRun, type Source } from "./useRun";
import { useWorkspace } from "./useWorkspace";

export function LessonView({ lesson, pattern }: { lesson: Lesson; pattern: Pattern }) {
  const workspace = useWorkspace(lesson);
  const [source, setSource] = useState<Source>("yours");
  const { state, run } = useRun();
  const files = source === "yours" ? workspace.files : lesson.solution;
  const runShown = () => void run(files, source);

  return (
    <div className="flex flex-col lg:h-dvh">
      <LessonHeader pattern={pattern} />
      {!workspace.canSave && <StorageNotice />}
      {workspace.outdated && <UpdateNotice onReset={workspace.reset} onKeep={workspace.keepCode} />}
      <main className="flex min-h-0 flex-1 flex-col">
        <LessonLayout
          explanation={<Explanation lesson={lesson} pattern={pattern} done={workspace.done} />}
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
            <>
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
              {workspace.done && <DoneBar lesson={lesson} />}
            </>
          }
          output={<OutputPane state={state} />}
        />
      </main>
    </div>
  );
}

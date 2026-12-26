import { useCallback, useMemo, useState } from "react";
import type { Position } from "./CodeEditor";
import { CodePane } from "./CodePane";
import { findErrors, locate, type LocatedError } from "./compileErrors";
import { compareOutput } from "./compareOutput";
import { DoneBar } from "./DoneBar";
import { Explanation } from "./Explanation";
import { LessonActions } from "./LessonActions";
import { LessonHeader } from "./LessonHeader";
import { LessonLayout } from "./LessonLayout";
import { MAIN_FILE } from "./fileRules";
import type { Lesson, SourceFile } from "./lessons";
import { StorageNotice, UpdateNotice } from "./Notices";
import { OutputPane } from "./OutputPane";
import type { Pattern } from "./patterns";
import { useRun, type RunState, type Source } from "./useRun";
import { useWorkspace } from "./useWorkspace";

export function LessonView({ lesson, pattern }: { lesson: Lesson; pattern: Pattern }) {
  const workspace = useWorkspace(lesson);
  const [source, setSource] = useState<Source>("yours");
  const [explained, setExplained] = useState(workspace.done);
  const explain = useCallback(() => setExplained(true), []);
  const [selected, setSelected] = useState(MAIN_FILE);
  const [jump, setJump] = useState<Position>();
  const { state, run } = useRun();
  const files = source === "yours" ? workspace.files : lesson.solution;
  const runShown = () => void run(files, source);

  const ranSource = state.kind === "finished" ? state.source : source;
  const ranFiles = ranSource === "yours" ? workspace.files : lesson.solution;
  const errors = useMemo(() => errorsOf(state, ranFiles), [state, ranFiles]);
  const marks = useMemo(() => byFile(ranSource === source ? errors : []), [errors, ranSource, source]);

  const comparison = useMemo(() => comparisonOf(state, lesson.expectedOutput), [state, lesson]);
  const untouched = state.kind === "finished" && sameFiles(state.files, lesson.starter);

  function openError({ file, line, lineNow, column }: LocatedError) {
    setSource(ranSource);
    setSelected(file);
    setJump({ line: lineNow ?? line, column });
  }

  return (
    <div className="flex flex-col lg:h-dvh">
      <LessonHeader pattern={pattern} />
      {!workspace.canSave && <StorageNotice />}
      {workspace.outdated && <UpdateNotice onReset={workspace.reset} onKeep={workspace.keepCode} />}
      <main className="flex min-h-0 flex-1 flex-col">
        <LessonLayout
          explanation={<Explanation lesson={lesson} pattern={pattern} done={workspace.done} open={explained} onOpen={explain} />}
          code={
            <CodePane
              source={source}
              files={files}
              selected={selected}
              errors={marks}
              jump={jump}
              onSelect={setSelected}
              onJumped={() => setJump(undefined)}
              onSourceChange={(next) => {
                setSource(next);
                if (next === "solution") explain();
              }}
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
                onToggleDone={() => {
                  workspace.toggleDone();
                  explain();
                }}
              />
              {workspace.done && <DoneBar lesson={lesson} />}
            </>
          }
          output={<OutputPane state={state} comparison={comparison} untouched={untouched} errors={errors} onOpenError={openError} />}
        />
      </main>
    </div>
  );
}

/** The compile errors of the last run, and where they are in the files as they are now. */
function errorsOf(state: RunState, filesNow: SourceFile[]): LocatedError[] {
  if (state.kind !== "finished" || state.result.status !== "COMPILE_ERROR") return [];
  return locate(findErrors(state.result.stderr), state.files, filesNow);
}

/** Only errors whose line is still there. */
function byFile(errors: LocatedError[]): ReadonlyMap<string, LocatedError[]> {
  const files = new Map<string, LocatedError[]>();
  for (const error of errors) {
    if (error.lineNow) files.set(error.file, [...(files.get(error.file) ?? []), error]);
  }
  return files;
}

/** Only for complete output of the learner's own code. */
function comparisonOf(state: RunState, expected: string) {
  if (state.kind !== "finished" || state.source !== "yours") return undefined;
  const { status, stdout, truncated } = state.result;
  return status === "SUCCESS" && !truncated ? compareOutput(stdout, expected) : undefined;
}

function sameFiles(a: SourceFile[], b: SourceFile[]): boolean {
  return a.length === b.length && a.every(({ name, content }) => b.some((file) => file.name === name && file.content === content));
}

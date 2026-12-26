import { Trash2 } from "lucide-react";
import { AddFile } from "./AddFile";
import { CodeComparison } from "./CodeComparison";
import { CodeEditor, type Position } from "./CodeEditor";
import { compareFiles, type FilePair } from "./compareCode";
import type { LocatedError } from "./compileErrors";
import { ConfirmButton } from "./ConfirmButton";
import { MAIN_FILE } from "./fileRules";
import { FileTabs, tabId } from "./FileTabs";
import { SchemePicker } from "./SchemePicker";
import type { SourceFile } from "./lessons";
import type { Source } from "./useRun";

/** What the code pane shows: one version to work with, or both side by side. */
export type View = Source | "compare";

type Props = {
  view: View;
  files: SourceFile[];
  solution: SourceFile[];
  /** Name of the open file. */
  selected: string;
  /** Compile errors by file name. */
  errors: ReadonlyMap<string, LocatedError[]>;
  /** A place in the open file to go to. */
  jump: Position | undefined;
  onSelect: (name: string) => void;
  onJumped: () => void;
  onViewChange: (view: View) => void;
  onEdit: (name: string, content: string) => void;
  onAdd: (name: string) => void;
  onRemove: (name: string) => void;
  onRun: () => void;
};

const views: { id: View; label: string }[] = [
  { id: "yours", label: "Your code" },
  { id: "solution", label: "Solution" },
  { id: "compare", label: "Compare" },
];

const NO_ERRORS: LocatedError[] = [];
const NO_MARKS: ReadonlyMap<string, LocatedError[]> = new Map();

export function CodePane({
  view, files, solution, selected, errors, jump, onSelect, onJumped, onViewChange, onEdit, onAdd, onRemove, onRun,
}: Props) {
  // The selected file may be missing after a delete, a reset or a switch to the solution.
  const file = files.find((candidate) => candidate.name === selected) ?? files[0];
  if (!file) return null;
  const editable = view === "yours";
  const pairs = view === "compare" ? compareFiles(files, solution) : undefined;
  const pair = pairs?.find((candidate) => candidate.name === selected) ?? pairs?.[0];
  const open = pair?.name ?? file.name;

  return (
    <div className="flex h-full flex-col bg-editor dark-area [scrollbar-color:var(--code-gutter)_transparent] scheme-dark">
      <div className="flex items-center gap-2 bg-editor-deep px-3 py-2">
        <div role="tablist" aria-label="Code version" className="flex gap-1">
          {views.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={view === id}
              onClick={() => onViewChange(id)}
              className="rounded-md px-3 py-1.5 text-sm font-medium text-on-dark-muted transition-colors hover:text-white aria-selected:bg-editor-line aria-selected:text-white"
            >
              {label}
            </button>
          ))}
        </div>
        <SchemePicker />
      </div>
      <div className="flex items-center border-b border-editor-line">
        <FileTabs files={pairs ?? files} active={open} errors={pairs ? NO_MARKS : errors} notes={pairs && notesOf(pairs)} onSelect={onSelect} />
        {view === "solution" && <span className="ml-auto shrink-0 px-4 text-xs text-on-dark-muted">One good solution, read-only</span>}
        {editable && (
          <AddFile
            files={files}
            onAdd={(name) => {
              onAdd(name);
              onSelect(name);
            }}
          />
        )}
        {editable && file.name !== MAIN_FILE && (
          <ConfirmButton
            trigger={
              <button type="button" aria-label={`Delete ${file.name}`} title={`Delete ${file.name}`} className="ml-auto p-2 text-on-dark-muted hover:text-white">
                <Trash2 aria-hidden className="size-4" />
              </button>
            }
            title={`Delete ${file.name}?`}
            description="Its code will be gone. You can still get the starter files back with Reset."
            action="Delete file"
            onConfirm={() => onRemove(file.name)}
          />
        )}
      </div>
      <div id="editor-panel" role="tabpanel" aria-labelledby={tabId(open)} className="min-h-0 flex-1">
        {pair ? (
          <CodeComparison key={pair.name} file={pair} />
        ) : (
          <CodeEditor
            key={`${view}/${file.name}`}
            value={file.content}
            readOnly={!editable}
            label={editable ? file.name : `${file.name}, solution, read-only`}
            describedBy="editor-help"
            errors={errors.get(file.name) ?? NO_ERRORS}
            jump={jump}
            onJumped={onJumped}
            onChange={(content) => onEdit(file.name, content)}
            onRun={onRun}
          />
        )}
      </div>
      <p id="editor-help" className="px-4 py-1.5 text-xs text-on-dark-muted">
        {pair
          ? "Different isn't wrong. Compare the structure, not every line."
          : "Ctrl/Cmd+Enter runs the code. To leave the editor by keyboard, press Esc, then Tab."}
      </p>
    </div>
  );
}

/** Files that only one side has. */
function notesOf(pairs: FilePair[]): ReadonlyMap<string, string> {
  const notes = new Map<string, string>();
  for (const { name, yours, solution } of pairs) {
    if (solution === undefined) notes.set(name, "only yours");
    if (yours === undefined) notes.set(name, "only in the solution");
  }
  return notes;
}

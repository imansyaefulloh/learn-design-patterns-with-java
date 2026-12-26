import { Trash2 } from "lucide-react";
import { AddFile } from "./AddFile";
import { CodeEditor, type Position } from "./CodeEditor";
import type { LocatedError } from "./compileErrors";
import { ConfirmButton } from "./ConfirmButton";
import { MAIN_FILE } from "./fileRules";
import { FileTabs, tabId } from "./FileTabs";
import type { SourceFile } from "./lessons";
import type { Source } from "./useRun";

type Props = {
  source: Source;
  files: SourceFile[];
  /** Name of the open file. */
  selected: string;
  /** Compile errors by file name. */
  errors: ReadonlyMap<string, LocatedError[]>;
  /** A place in the open file to go to. */
  jump: Position | undefined;
  onSelect: (name: string) => void;
  onJumped: () => void;
  onSourceChange: (source: Source) => void;
  onEdit: (name: string, content: string) => void;
  onAdd: (name: string) => void;
  onRemove: (name: string) => void;
  onRun: () => void;
};

const sources: { id: Source; label: string }[] = [
  { id: "yours", label: "Your code" },
  { id: "solution", label: "Solution" },
];

const NO_ERRORS: LocatedError[] = [];

export function CodePane({
  source, files, selected, errors, jump, onSelect, onJumped, onSourceChange, onEdit, onAdd, onRemove, onRun,
}: Props) {
  // The selected file may be missing after a delete, a reset or a switch to the solution.
  const file = files.find((candidate) => candidate.name === selected) ?? files[0];
  if (!file) return null;
  const editable = source === "yours";

  return (
    <div className="flex h-full flex-col bg-editor dark-area [scrollbar-color:#4a6488_transparent] scheme-dark">
      <div role="tablist" aria-label="Code version" className="flex gap-1 bg-editor-deep px-3 py-2">
        {sources.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={source === id}
            onClick={() => onSourceChange(id)}
            className="rounded-md px-3 py-1.5 text-sm font-medium text-on-dark-muted transition-colors hover:text-white aria-selected:bg-editor-line aria-selected:text-white"
          >
            {label}
          </button>
        ))}
      </div>
      <div className="flex items-center border-b border-editor-line">
        <FileTabs files={files} active={file.name} errors={errors} onSelect={onSelect} />
        {!editable && <span className="ml-auto shrink-0 px-4 text-xs text-on-dark-muted">One good solution, read-only</span>}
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
      <div id="editor-panel" role="tabpanel" aria-labelledby={tabId(file.name)} className="min-h-0 flex-1">
        <CodeEditor
          key={`${source}/${file.name}`}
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
      </div>
      <p id="editor-help" className="px-4 py-1.5 text-xs text-on-dark-muted">
        Ctrl/Cmd+Enter runs the code. To leave the editor by keyboard, press Esc, then Tab.
      </p>
    </div>
  );
}

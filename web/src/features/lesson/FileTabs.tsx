import type { KeyboardEvent } from "react";
import type { SourceFile } from "./lessons";

type Props = {
  files: SourceFile[];
  active: string;
  onSelect: (name: string) => void;
};

export const tabId = (name: string) => `file-${name.replace(".", "-")}`;

export function FileTabs({ files, active, onSelect }: Props) {
  function moveWithArrows(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    const index = files.findIndex((file) => file.name === active);
    const next = files[(index + step + files.length) % files.length];
    if (!next) return;
    onSelect(next.name);
    document.getElementById(tabId(next.name))?.focus();
  }

  return (
    <div role="tablist" aria-label="Files" className="flex min-w-0 overflow-x-auto px-1" onKeyDown={moveWithArrows}>
      {files.map((file) => (
        <button
          key={file.name}
          type="button"
          role="tab"
          id={tabId(file.name)}
          aria-selected={file.name === active}
          aria-controls="editor-panel"
          tabIndex={file.name === active ? 0 : -1}
          onClick={() => onSelect(file.name)}
          className="shrink-0 border-b-2 border-transparent px-3 py-2.5 font-mono text-xs text-on-dark-muted outline-offset-[-2px] hover:text-white aria-selected:border-amber aria-selected:text-white"
        >
          {file.name}
        </button>
      ))}
    </div>
  );
}

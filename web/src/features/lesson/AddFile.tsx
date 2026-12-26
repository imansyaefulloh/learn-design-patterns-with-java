import { Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { checkNewFile } from "./fileRules";
import type { SourceFile } from "./lessons";

export function AddFile({ files, onAdd }: { files: SourceFile[]; onAdd: (name: string) => void }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const checked = checkNewFile(String(new FormData(event.currentTarget).get("name")), files);
    if ("error" in checked) {
      setError(checked.error);
      return;
    }
    close();
    onAdd(checked.name);
  }

  function close() {
    setOpen(false);
    setError("");
  }

  if (!open) {
    return (
      <button type="button" aria-label="Add file" title="Add file" onClick={() => setOpen(true)} className="p-2 text-[#b4c3d6] hover:text-white">
        <Plus aria-hidden className="size-4" />
      </button>
    );
  }
  return (
    <form onSubmit={submit} onKeyDown={(event) => event.key === "Escape" && close()} className="flex flex-wrap items-center gap-2 px-2 py-1">
      <input
        // The learner just asked for this field, so moving there is expected.
        autoFocus
        name="name"
        aria-label="File name"
        aria-invalid={error !== ""}
        placeholder="Order.java"
        className="w-40 rounded border border-[#5f7898] bg-[#0d1a2c] px-2 py-1 font-mono text-xs text-white placeholder:text-[#8b9db5]"
      />
      <button type="submit" className="rounded bg-[#ffb454] px-2 py-1 text-xs font-semibold text-[#13233a]">
        Add
      </button>
      <button type="button" onClick={close} className="px-1 text-xs text-[#b4c3d6] underline">
        Cancel
      </button>
      {error && (
        <p role="alert" className="w-full text-xs text-[#ffb4ab]">
          {error}
        </p>
      )}
    </form>
  );
}

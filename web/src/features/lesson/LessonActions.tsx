import { Check, Play, RotateCcw } from "lucide-react";
import { mainButton } from "@/components/mainButton";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "./ConfirmButton";

type Props = {
  running: boolean;
  done: boolean;
  onRun: () => void;
  onReset: () => void;
  onToggleDone: () => void;
};

export function LessonActions({ running, done, onRun, onReset, onToggleDone }: Props) {
  return (
    <div className="flex items-center gap-2 border-b border-editor-line bg-editor-deep px-4 py-2.5 text-on-dark dark-area">
      <Button disabled={running} onClick={onRun} className={mainButton({ size: "bar" })}>
        <Play aria-hidden className="fill-current" />
        {running ? "Running…" : "Run"}
      </Button>
      <ConfirmButton
        trigger={
          <Button variant="ghost" className="text-on-dark-muted hover:bg-editor hover:text-white">
            <RotateCcw aria-hidden />
            Reset
          </Button>
        }
        title="Reset your code?"
        description="This replaces all your files with the starter code. It can't be undone."
        action="Reset code"
        onConfirm={onReset}
      />
      <Button
        variant="outline"
        aria-pressed={done}
        onClick={onToggleDone}
        className="ml-auto border-input/60 bg-transparent text-on-dark shadow-none hover:bg-editor dark:bg-transparent dark:hover:bg-editor hover:text-white aria-pressed:border-code-string aria-pressed:text-code-string"
      >
        {done && <Check aria-hidden strokeWidth={3} />}
        {done ? "Done" : "Mark as done"}
      </Button>
    </div>
  );
}

import { Check, Play, RotateCcw } from "lucide-react";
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
    <div className="flex items-center gap-2 border-b bg-card px-4 py-2">
      <Button size="sm" disabled={running} onClick={onRun}>
        <Play aria-hidden />
        {running ? "Running…" : "Run"}
      </Button>
      <ConfirmButton
        trigger={
          <Button size="sm" variant="ghost">
            <RotateCcw aria-hidden />
            Reset
          </Button>
        }
        title="Reset your code?"
        description="This replaces all your files with the starter code. It can't be undone."
        action="Reset code"
        onConfirm={onReset}
      />
      <Button size="sm" variant={done ? "secondary" : "outline"} aria-pressed={done} onClick={onToggleDone} className="ml-auto">
        {done && <Check aria-hidden />}
        {done ? "Done" : "Mark as done"}
      </Button>
    </div>
  );
}

import type { ReactNode } from "react";
import { Group, Panel, Separator } from "react-resizable-panels";
import { useMediaQuery } from "@/lib/useMediaQuery";

type Props = { explanation: ReactNode; code: ReactNode; actions: ReactNode; output: ReactNode };

/** Side by side and resizable on wide screens, stacked on narrow ones. */
export function LessonLayout({ explanation, code, actions, output }: Props) {
  const wide = useMediaQuery("(min-width: 1024px)");
  if (!wide) {
    return (
      <div>
        {explanation}
        <div className="h-[28rem]">{code}</div>
        {actions}
        <div className="h-72">{output}</div>
      </div>
    );
  }
  return (
    <Group orientation="horizontal" className="min-h-0 flex-1">
      <Panel defaultSize="40%" minSize="25%">
        {explanation}
      </Panel>
      <Separator aria-label="Resize explanation" className="w-1.5 bg-editor-line transition-colors hover:bg-amber focus-visible:bg-ring" />
      <Panel minSize="35%">
        <Group orientation="vertical">
          <Panel defaultSize="66%" minSize="25%">
            {code}
          </Panel>
          <Separator aria-label="Resize output" className="h-1.5 bg-editor-line transition-colors hover:bg-amber focus-visible:bg-ring" />
          <Panel minSize="20%">
            <div className="flex h-full flex-col">
              {actions}
              <div className="min-h-0 flex-1">{output}</div>
            </div>
          </Panel>
        </Group>
      </Panel>
    </Group>
  );
}

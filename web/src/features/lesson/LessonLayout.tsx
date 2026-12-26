import type { ReactNode } from "react";
import { Group, Panel, Separator, type Layout } from "react-resizable-panels";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { NarrowLayout } from "./NarrowLayout";

type Props = {
  title: string;
  explanation: ReactNode;
  code: ReactNode;
  actions: ReactNode;
  output: ReactNode;
  /** Lets the code use the whole width, on top of the explanation. */
  wideCode: boolean;
};

/** The sizes a learner has chosen, kept while they move between lessons. */
const sizes: { columns?: Layout; rows?: Layout } = {};

/** Side by side and resizable on wide screens, one at a time on narrow ones. */
export function LessonLayout({ title, explanation, code, actions, output, wideCode }: Props) {
  const wide = useMediaQuery("(min-width: 1024px)");
  if (!wide) {
    return <NarrowLayout title={title} explanation={explanation} code={code} actions={actions} output={output} />;
  }
  return (
    <Group
      orientation="horizontal"
      defaultLayout={sizes.columns}
      onLayoutChanged={(layout) => void (sizes.columns = layout)}
      disabled={wideCode}
      className="relative min-h-0 flex-1"
    >
      <Panel id="explanation" defaultSize="40%" minSize="25%">
        {/* Covered, not removed, so its scroll position and open hints stay. */}
        <div inert={wideCode} className="h-full">
          {explanation}
        </div>
      </Panel>
      <Separator aria-label="Resize explanation" disabled={wideCode} className="code-area w-1.5 bg-editor-line transition-colors hover:bg-amber focus-visible:bg-ring" />
      <Panel id="workspace" minSize="35%">
        <div className={wideCode ? "code-area absolute inset-0 z-20" : "code-area h-full"}>
          <Group
            orientation="vertical"
            defaultLayout={sizes.rows}
            onLayoutChanged={(layout) => void (sizes.rows = layout)}
          >
            <Panel id="code" defaultSize="66%" minSize="25%">
              {code}
            </Panel>
            <Separator aria-label="Resize output" className="h-1.5 bg-editor-line transition-colors hover:bg-amber focus-visible:bg-ring" />
            <Panel id="output" minSize="20%">
              <div className="flex h-full flex-col">
                {actions}
                <div className="min-h-0 flex-1">{output}</div>
              </div>
            </Panel>
          </Group>
        </div>
      </Panel>
    </Group>
  );
}

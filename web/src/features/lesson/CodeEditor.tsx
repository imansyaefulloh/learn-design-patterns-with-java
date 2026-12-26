import { indentWithTab } from "@codemirror/commands";
import { java } from "@codemirror/lang-java";
import { HighlightStyle, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { EditorState, Prec } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { basicSetup } from "codemirror";
import { useEffect, useEffectEvent, useRef } from "react";

type Props = {
  value: string;
  readOnly: boolean;
  /** Read out by screen readers, such as "Main.java". */
  label: string;
  describedBy: string;
  onChange: (value: string) => void;
  onRun: () => void;
};

const theme = EditorView.theme(
  {
    "&": { height: "100%", backgroundColor: "#13233a", color: "#e3ebf5", fontSize: "14px" },
    ".cm-scroller": { fontFamily: '"JetBrains Mono Variable", ui-monospace, monospace', lineHeight: "1.55" },
    ".cm-gutters": { backgroundColor: "#13233a", color: "#8b9db5", border: "none" },
    ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "#1b2f4c" },
    ".cm-cursor": { borderLeftColor: "#ffb454" },
    "&.cm-focused": { outline: "2px solid #7ab8ff", outlineOffset: "-2px" },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": { backgroundColor: "#33507a !important" },
    ".cm-matchingBracket": { backgroundColor: "#33507a", color: "inherit" },
  },
  { dark: true },
);

const highlighting = HighlightStyle.define([
  { tag: [tags.keyword, tags.modifier, tags.controlKeyword], color: "#ffb454" },
  { tag: [tags.string, tags.character], color: "#a5dba0" },
  { tag: [tags.number, tags.bool, tags.null], color: "#f2a6c0" },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: "#9aabc2", fontStyle: "italic" },
  { tag: [tags.typeName, tags.className, tags.annotation, tags.meta], color: "#8fd0ff" },
  { tag: [tags.function(tags.variableName), tags.definition(tags.variableName)], color: "#e3ebf5" },
]);

/** A Java editor. Give it a new `key` to show a different file. */
export function CodeEditor({ value, readOnly, label, describedBy, onChange, onRun }: Props) {
  const parent = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView>(null);
  const changed = useEffectEvent(onChange);
  const runRequested = useEffectEvent(onRun);
  const initialValue = useEffectEvent(() => value);

  useEffect(() => {
    if (!parent.current) return;
    const editor = new EditorView({
      parent: parent.current,
      state: EditorState.create({
        doc: initialValue(),
        extensions: [
          // Placed first, because the default keys use Ctrl/Cmd+Enter for a new line.
          Prec.highest(keymap.of([{ key: "Mod-Enter", run: () => (runRequested(), true) }])),
          basicSetup,
          keymap.of([indentWithTab]),
          indentUnit.of("    "),
          java(),
          theme,
          syntaxHighlighting(highlighting),
          EditorState.readOnly.of(readOnly),
          // The tab index changes nothing for keyboards, but lets accessibility tools see that they work.
          EditorView.contentAttributes.of({ "aria-label": label, "aria-describedby": describedBy, tabindex: "0" }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) changed(update.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = editor;
    return () => editor.destroy();
  }, [readOnly, label, describedBy]);

  // Follow outside changes, such as a reset, without disturbing normal typing.
  useEffect(() => {
    const editor = view.current;
    if (editor && editor.state.doc.toString() !== value) {
      editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: value } });
    }
  }, [value]);

  return <div ref={parent} className="h-full min-h-0" />;
}

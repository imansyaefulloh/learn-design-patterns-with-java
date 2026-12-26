import { indentWithTab } from "@codemirror/commands";
import { java } from "@codemirror/lang-java";
import { HighlightStyle, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { setDiagnostics, type Diagnostic } from "@codemirror/lint";
import { EditorState, Prec, type Text } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { basicSetup } from "codemirror";
import { useEffect, useEffectEvent, useRef } from "react";
import type { LocatedError } from "./compileErrors";

/** The line starts at 1, the column at 0. */
export type Position = { line: number; column: number };

type Props = {
  value: string;
  readOnly: boolean;
  /** Read out by screen readers, such as "Main.java". */
  label: string;
  describedBy: string;
  /** Their lines are underlined. */
  errors: LocatedError[];
  /** Puts the cursor there, once. */
  jump: Position | undefined;
  onJumped: () => void;
  onChange: (value: string) => void;
  onRun: () => void;
};

const theme = EditorView.theme(
  {
    "&": { height: "100%", backgroundColor: "var(--editor)", color: "var(--on-dark)", fontSize: "14px" },
    ".cm-scroller": { fontFamily: '"JetBrains Mono Variable", ui-monospace, monospace', lineHeight: "1.55" },
    ".cm-gutters": { backgroundColor: "var(--editor)", color: "var(--code-gutter)", border: "none" },
    ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "var(--code-active)" },
    ".cm-cursor": { borderLeftColor: "var(--code-cursor)" },
    "&.cm-focused": { outline: "2px solid #7ab8ff", outlineOffset: "-2px" },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": { backgroundColor: "var(--code-select) !important" },
    ".cm-lintRange-error": {
      backgroundImage: "none",
      textDecoration: "underline wavy #ff8a7d 1px",
      textUnderlineOffset: "4px",
      textDecorationSkipInk: "none",
    },
    ".cm-tooltip": { backgroundColor: "var(--editor-deep)", color: "var(--on-dark)", border: "1px solid var(--editor-line)", borderRadius: "6px" },
    ".cm-diagnostic": { padding: "8px 12px", fontSize: "13px", whiteSpace: "pre-wrap" },
    ".cm-diagnostic-error": { borderLeft: "3px solid #ff8a7d" },
    ".cm-matchingBracket": { backgroundColor: "var(--code-select)", color: "inherit" },
  },
  { dark: true },
);

const highlighting = HighlightStyle.define([
  { tag: [tags.keyword, tags.modifier, tags.controlKeyword], color: "var(--code-keyword)" },
  { tag: [tags.string, tags.character], color: "var(--code-string)" },
  { tag: [tags.number, tags.bool, tags.null], color: "var(--code-number)" },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: "var(--code-comment)", fontStyle: "italic" },
  { tag: [tags.typeName, tags.className, tags.annotation, tags.meta], color: "var(--code-type)" },
  { tag: [tags.function(tags.variableName), tags.definition(tags.variableName)], color: "var(--on-dark)" },
]);

function toDiagnostics(errors: LocatedError[], doc: Text): Diagnostic[] {
  return errors.flatMap(({ lineNow, message }) => {
    if (!lineNow || lineNow > doc.lines) return [];
    const { from, to, text } = doc.line(lineNow);
    const code = text.trim();
    const start = from + text.indexOf(code);
    return [{ from: start, to: Math.min(start + code.length, to), severity: "error" as const, message }];
  });
}

/** A Java editor. Give it a new `key` to show a different file. */
export function CodeEditor({ value, readOnly, label, describedBy, errors, jump, onJumped, onChange, onRun }: Props) {
  const parent = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView>(null);
  const changed = useEffectEvent(onChange);
  const runRequested = useEffectEvent(onRun);
  const jumped = useEffectEvent(onJumped);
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

  useEffect(() => {
    const editor = view.current;
    if (editor) editor.dispatch(setDiagnostics(editor.state, toDiagnostics(errors, editor.state.doc)));
  }, [errors]);

  useEffect(() => {
    const editor = view.current;
    if (!editor || !jump) return;
    const line = editor.state.doc.line(Math.min(jump.line, editor.state.doc.lines));
    const position = Math.min(line.from + jump.column, line.to);
    editor.dispatch({ selection: { anchor: position }, effects: EditorView.scrollIntoView(position, { y: "center" }) });
    editor.focus();
    jumped();
  }, [jump]);

  return <div ref={parent} className="h-full min-h-0" />;
}

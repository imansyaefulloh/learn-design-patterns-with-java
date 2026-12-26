const token =
  /(?<comment>\/\/.*|^[ \t]*\/?\*.*)|(?<string>"[^"\n]*")|(?<keyword>\b(?:public|private|static|final|class|interface|void|int|long|boolean|if|else|for|while|switch|case|return|throw|new|extends|implements|record|sealed|permits|enum|abstract|default|import|package|protected|synchronized|this|super|try|catch|double|char|instanceof|null|true|false)\b)|(?<number>\b\d+\b)|(?<type>\b[A-Z]\w*\b)/gm;

const colors: Record<string, string> = {
  comment: "text-code-comment italic",
  string: "text-code-string",
  keyword: "text-code-keyword",
  number: "text-code-number",
  type: "text-code-type",
};

/** Colors a short Java example without loading the code editor. */
export function JavaCode({ code }: { code: string }) {
  const parts = [];
  let end = 0;
  for (const match of code.matchAll(token)) {
    const kind = Object.entries(match.groups ?? {}).find(([, text]) => text !== undefined)?.[0] ?? "";
    parts.push(code.slice(end, match.index));
    parts.push(
      <span key={match.index} className={colors[kind]}>
        {match[0]}
      </span>,
    );
    end = match.index + match[0].length;
  }
  parts.push(code.slice(end));
  return <code>{parts}</code>;
}

const token =
  /(?<comment>\/\/.*)|(?<string>"[^"\n]*")|(?<keyword>\b(?:public|private|static|final|class|interface|void|int|if|else|return|throw|new)\b)|(?<number>\b\d+\b)|(?<type>\b[A-Z]\w*\b)/g;

const colors: Record<string, string> = {
  comment: "text-code-comment italic",
  string: "text-code-string",
  keyword: "text-amber",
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
  // Without ligatures, so that "->" looks the way learners have to type it.
  return <code className="[font-variant-ligatures:none]">{parts}</code>;
}

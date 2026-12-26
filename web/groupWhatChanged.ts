import type { ElementContent, Root, RootContent } from "hast";

const isHeading = (node: RootContent) => node.type === "element" && node.tagName === "h2";

const isWhatChanged = (node: RootContent) =>
  node.type === "element" && isHeading(node) && node.children.some((child) => child.type === "text" && child.value === "What changed");

/** Wraps "What changed" and everything up to the next heading in a <section>, so that the lesson page can close it. */
export function groupWhatChanged() {
  return (tree: Root) => {
    const start = tree.children.findIndex(isWhatChanged);
    if (start === -1) return;
    const next = tree.children.findIndex((node, index) => index > start && isHeading(node));
    const end = next === -1 ? tree.children.length : next;
    const children = tree.children.slice(start, end) as ElementContent[];
    tree.children.splice(start, end - start, { type: "element", tagName: "section", properties: {}, children });
  };
}

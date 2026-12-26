export type Version = "messy" | "fixed";
/** A line with its place in each version that has it. */
export type StoryLine = { text: string } & Partial<Record<Version, number>>;

// The ParcelTracker of the Observer lesson, shortened.
const lines: [owner: Version | "both", text: string][] = [
  ["both", "class ParcelTracker {"],
  ["messy", "  EmailSender email = new EmailSender();"],
  ["messy", "  SupportScreen screen = new SupportScreen();"],
  ["fixed", "  List<StatusListener> listeners = new ArrayList<>();"],
  ["both", ""],
  ["fixed", "  void addListener(StatusListener listener) {"],
  ["fixed", "    listeners.add(listener);"],
  ["fixed", "  }"],
  ["fixed", ""],
  ["both", "  void updateStatus(String status) {"],
  ["messy", "    email.sendUpdate(status);"],
  ["messy", "    screen.refresh(status);"],
  ["fixed", "    for (StatusListener listener : listeners) {"],
  ["fixed", "      listener.onStatusChanged(status);"],
  ["fixed", "    }"],
  ["both", "  }"],
  ["both", "}"],
];

const placeIn = (version: Version, index: number) => {
  const has = (owner: string | undefined) => owner === version || owner === "both";
  return has(lines[index]?.[0]) ? { [version]: lines.slice(0, index).filter(([owner]) => has(owner)).length } : {};
};

/** Both versions in one list. Lines that stay move to their new place, the others come and go. */
export const storyLines: StoryLine[] = lines.map(([, text], index) => ({ text, ...placeIn("messy", index), ...placeIn("fixed", index) }));

export const linesOf = (version: Version) => storyLines.filter((line) => line[version] !== undefined);

/** Lines of the longer version. */
export const HEIGHT = linesOf("fixed").length;

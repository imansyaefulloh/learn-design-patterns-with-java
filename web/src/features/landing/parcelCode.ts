export type CodeLine = { text: string; marked?: boolean };

const mark = (text: string): CodeLine => ({ text, marked: true });
const plain = (text: string): CodeLine => ({ text });

// The ParcelTracker of the Observer lesson, shortened. Marked lines are only in one of the two versions.
export const messy: CodeLine[] = [
  plain("class ParcelTracker {"),
  mark("  EmailSender email = new EmailSender();"),
  mark("  SupportScreen screen = new SupportScreen();"),
  plain(""),
  plain("  void updateStatus(String status) {"),
  mark("    email.sendUpdate(status);"),
  mark("    screen.refresh(status);"),
  plain("  }"),
  plain("}"),
];

export const fixed: CodeLine[] = [
  plain("class ParcelTracker {"),
  mark("  List<StatusListener> listeners = new ArrayList<>();"),
  plain(""),
  mark("  void addListener(StatusListener listener) {"),
  mark("    listeners.add(listener);"),
  mark("  }"),
  plain(""),
  plain("  void updateStatus(String status) {"),
  mark("    for (StatusListener listener : listeners) {"),
  mark("      listener.onStatusChanged(status);"),
  mark("    }"),
  plain("  }"),
  plain("}"),
];

export const main: CodeLine[] = [
  plain("ParcelTracker tracker = new ParcelTracker();"),
  plain("tracker.addListener(new EmailSender());"),
  plain("tracker.addListener(new SupportScreen());"),
  mark("tracker.addListener(new Warehouse());"),
  plain(""),
  plain('tracker.updateStatus("delivered");'),
];

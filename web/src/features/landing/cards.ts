export type Card = {
  /** The same question on the practice page, where the code is longer. */
  id: string;
  code: string;
  change: string;
  /** A pattern's address, or "none". */
  answer: string;
  /** Why each one fits, or what fits better. In the order of the buttons. */
  choices: Record<string, string>;
};

export const cards: Card[] = [
  {
    id: "washing-machine",
    code: `void pressStart() {
    if (phase.equals("idle")) {
        phase = "washing";
    } else if (phase.equals("washing")) {
        phase = "paused";
    } else if (phase.equals("paused")) {
        phase = "washing";
    }
}`,
    change: "A washing machine gets a fourth phase, “delayed start”.",
    answer: "state",
    choices: {
      command: "Commands can store or undo button presses. But here, the same button means different things at different times.",
      state: "What the button does depends on the phase. Give each phase its own class, and it also decides which one comes next.",
      strategy: "The classes would look similar. But a strategy is chosen from outside. Here, the machine moves itself to another phase.",
      none: "Three phases are still readable. But each new one adds a branch to every button, and one is easily forgotten.",
    },
  },
  {
    id: "customer-age",
    code: `int priceInCents(int age) {
    if (age < 6) {
        return 0;
    }
    if (age < 18) {
        return 350;
    }
    return 600;
}`,
    change: "The pool gets more expensive next year. The age groups stay the same.",
    answer: "none",
    choices: {
      "chain-of-responsibility": "A chain could have one link per age group. But nobody adds links here, so it would only hide a simple if.",
      "factory-method": "That one is about which object to create. This method returns a number.",
      strategy: "It would help if new ways to calculate kept coming. Three rules that stay the same don't need it.",
      none: "Next year, you edit two numbers. A pattern would spread this short method over several files.",
    },
  },
  {
    id: "photo-effects",
    code: `class FramedPhoto extends Photo {
    String draw() { return "frame(" + super.draw() + ")"; }
}
class SepiaPhoto extends Photo {
    String draw() { return "sepia(" + super.draw() + ")"; }
}
class FramedSepiaPhoto extends SepiaPhoto {
    String draw() { return "frame(" + super.draw() + ")"; }
}`,
    change: "A date stamp is next, and users want to combine all effects freely.",
    answer: "decorator",
    choices: {
      bridge: "Bridge separates two things that vary. Here, only the effects vary, but you want several of them at once.",
      composite: "A composite treats many parts as one. An effect wraps exactly one photo.",
      decorator: "If each effect wraps a photo and is a photo itself, every combination works without a new class.",
      strategy: "A strategy swaps one way of doing a job for another. Here, the effects have to add up.",
    },
  },
];

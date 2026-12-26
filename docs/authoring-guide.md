# Writing a lesson

Use [Strategy](../content/patterns/strategy/lesson.mdx) as the model. A lesson takes a learner 15 to 30 minutes.

## Files

Create `content/patterns/<slug>/`, using the slug from `web/src/features/lesson/patterns.ts`:

| File | Contents |
|---|---|
| `lesson.mdx` | The explanation, starting with `export const version = 1;` |
| `diagram.json` | Boxes and arrows. `npm run draw:diagrams` turns it into `diagram.svg` and `diagram-dark.svg` |
| `starter/*.java` | Working code with the problem in it |
| `solution/*.java` | The same program, improved with the pattern |
| `expected-output.txt` | Exactly what the solution prints |

The site picks up a new folder by itself.

## Extra examples

Every pattern has two more examples, in the folders `2` and `3` inside the pattern's folder. They contain the same files as a lesson, without a diagram. Their titles are in `content/examples.json`, in order, starting with the title of the lesson itself.

An extra example must add something: another variant of the pattern, a typical mistake, or a shorter way in modern Java. Don't repeat the idea. Say how this case differs from the ones before.

Use these four headings: **Problem**, **How the pattern fits** (the role of each class), **Your task** and **What changed** (including when not to do it this way).

## Sections

A lesson uses these five headings, in this order:

1. **Problem:** what the program does, and which specific changes are painful. Point to real lines in the starter.
2. **Pattern idea:** the idea in two or three sentences, the diagram, and the role of each class.
3. **Your task:** numbered steps, then a **Go further** challenge.
4. **What changed:** what got better, and what it cost.
5. **When to use it, and when not to:** clear signs for and against, and simpler alternatives in modern Java.

## Code

- The starter must compile, run, and look like something a sensible person wrote in a hurry. No strawmen.
- One small, realistic situation, with names such as `Order` or `Parcel`. Never `Foo`.
- Java 21, standard library only, no packages, one top-level type per file.
- Same output every time: no random values, current time or keyboard input.
- Money is a whole number of cents. Lines stay under about 110 characters.
- The solution prints the same as the starter, unless the starter has a bug that the pattern fixes. Then the text says so.

## Tone

Write to one person who knows Java basics. Use short sentences and plain words. Explain a pattern term when it first appears. Say honestly when the pattern isn't worth it.

## Originality

Don't copy or closely paraphrase text, code, scenarios or diagrams from refactoring.guru, books or other sites. Pick a situation that isn't their example for that pattern.

## Before you finish

- [ ] `npm run draw:diagrams` and `npm run check:lessons` pass (run both from `web/`).
- [ ] You followed "Your task" yourself, starting from the starter code.
- [ ] Every class, method and number mentioned in the text exists in the code.
- [ ] The diagram has a description that makes sense without seeing it.
- [ ] If you changed the starter of a published lesson, you raised `version`.

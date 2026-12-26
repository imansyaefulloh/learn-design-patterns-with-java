# Intent: Learn Design Pattern with Java

Status: confirmed 2026-12-26

- **Outcome:** a public, interactive site covering all 22 design patterns in Java, with explanation, editable code, Run button, output and solution in one window.
- **Lesson format:** start from messy code, edit it, run it, compare it with the solution, and decide for yourself when you're done.
- **User:** people who know Java basics but haven't really used design patterns.
- **Why:** a portfolio piece for employers and the Java community that people really use.
- **Success:** within six months of launch, learners the author has never met have finished a few patterns and found it clearer than just reading about them.
- **Frontend:** React, TypeScript, Vite, Tailwind CSS and shadcn/ui.
- **Backend:** Spring Boot, with a separate sandboxed runner and no database.
- **Hosting:** Docker Compose behind nginx on an existing Linux VPS (2 vCPU, 8 GB RAM, about 5 GB free).
- **Content:** original, English only, and designed for desktop first. [Refactoring.guru](https://refactoring.guru/design-patterns/catalog) is the inspiration, not the source.
- **Out of scope:** accounts, syncing across devices, automatic grading, teaching Java syntax, and launching with fewer than 22 patterns.

The spec that implements this intent is [SPEC.md](../SPEC.md).

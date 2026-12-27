# Spec: Learn Design Pattern with Java — V1

Status: accepted as the basis for planning, 2026-12-26
Date: 2026-12-26
Source: [confirmed intent](intent/learn-design-pattern-with-java.md)

## Objective

Build a public website that teaches all 22 design patterns through hands-on Java lessons. Each lesson opens with messy code that the pattern fixes. The learner reads, edits, runs and compares with a solution without leaving the page.

**User:** someone who knows Java basics (classes, interfaces, inheritance) but hasn't really used design patterns.

**Purpose:** a portfolio piece that employers can open and learners actually use.

### User stories

1. As a visitor, I can browse all 22 patterns by category and open any lesson without signing up.
2. As a learner, I can see the explanation, code and output at the same time.
3. As a learner, I can edit the code, run it, and see the output, compiler errors or exceptions.
4. As a learner, I can view and run the solution whenever I want, without losing my own code.
5. As a learner, I can reset a lesson, mark it as done, and find my work intact when I return in the same browser.
6. As the owner, I can start the full stack locally with one Docker Compose command, with live reload.
7. As the owner, I can merge to `main` and have it deployed to my VPS without another step.

### Assumptions

These go beyond the confirmed intent. Correct any that are wrong.

1. Lessons target **Java 21 (LTS)**. It has records, sealed types and pattern matching, and it's already installed on the development machine.
2. Programs take no keyboard input. Each lesson's `Main` prints a result and exits.
3. All lessons are open from the start, with a suggested order but no locking.
4. Lessons can use several `.java` files, shown as editor tabs. Learners can edit, add and delete files, but `Main.java` always stays.
5. One spec covers the site, API and runner, because none of them is useful alone.
6. The GitHub repository is public, which suits a portfolio and lets the VPS pull code and images without credentials.

## Features

### Catalog page (`/`)

- Shows 22 patterns in three groups, each with a one-line summary and saved progress, such as "2 of 3 done":
  - **Creational (5):** Factory Method, Abstract Factory, Builder, Prototype, Singleton
  - **Structural (7):** Adapter, Bridge, Composite, Decorator, Facade, Flyweight, Proxy
  - **Behavioral (10):** Chain of Responsibility, Command, Iterator, Mediator, Memento, Observer, State, Strategy, Template Method, Visitor
- Counts every example in the overall progress, such as "5 of 66 examples done, in 3 of 22 patterns". A pattern whose examples are only started says "In progress".
- Opens with a short example that visitors can run in two versions, messy and improved, using the same sandbox as the lessons.
- Offers the best next lesson: the unfinished example changed last, then the first lesson of a new pattern, then the extra examples. New visitors start with Strategy.
- Finds patterns by name or by what they do.
- Explains how a lesson works and answers common questions. It makes no claims we can't prove, such as invented reviews or user numbers.

### Lesson page (`/patterns/:slug`, extra examples at `/patterns/:slug/2` and `/3`)

```
┌──────────────────┬──────────────────────────────────┐
│ Explanation      │ [Your code] [Solution] [Compare] │
│                  │ Main.java | Order.java | +       │
│ Problem          │                                  │
│ Pattern idea     │   code editor                    │
│ Diagram          │                                  │
│ Your task        ├──────────────────────────────────┤
│ When to use it   │ [Run] [Reset]      [Mark done]   │
│                  │ Output                           │
└──────────────────┴──────────────────────────────────┘
```

- The explanation opens with the pattern's drawing, category and summary. Links to its five sections stay visible and show the current one.
- The task has one or two hints, closed at first. **Show a hint** opens them one at a time. They don't open **What changed**, and nothing about them is saved or counted.
- **What changed** is closed at first, because it explains the solution. It opens with its button, its section link, the Solution or Compare tab, or the done mark, and when the browser's page search finds it. It's never locked, and nothing about it is saved: finished lessons show it open.
- Every pattern has three examples, and links at the top switch between them. Each keeps its own code and done mark. The first one is the full lesson, and **Continue with** moves on to the next pattern once that one is done. The home page counts all three.
- Moving between the home page, lessons and examples keeps the current page until the next one is ready, then fades over. Pane sizes stay as they are. There is no fade when the system asks for reduced motion.
- The header links to the practice page and the diagram guide, as on every page, and to the previous and next lesson. Once a lesson is done, the page offers the next unfinished one and a feedback link.
- Panes are resizable. Explanation and output scroll independently of the editor.
- **Your code** is editable. **Solution** is read-only. Run executes whichever is showing, and the output says which one ran.
- **Compare** shows the learner's code and the solution side by side, both read-only, one file at a time and matched by name. It covers the explanation while it's open. On narrow screens, one version is below the other. Differing lines get a soft background, never red or green, because different isn't wrong. Indentation and empty lines don't count. Run still runs the learner's code.
- Ctrl/Cmd+Enter runs the code. Run is disabled while a run is in progress.
- Compile errors, exceptions, timeouts and "server busy" each get a distinct, plain-language message.
- Compile errors are also shown in the editor: their lines are underlined, with the message on hover, and the tabs of their files are marked. Selecting an error in the output opens the file at that line.
- A mark moves along with its line, and disappears once that line is edited. The next run replaces all marks.
- When the learner's code ran to the end, its output is compared with the solution's. The page says that it matches, or highlights the first line that differs. It never says "correct", because output can't show whether the pattern was used. If the untouched starter already matches, the page says so.
- Reset asks for confirmation, then restores the starter code.
- Below 1024 px wide, a fixed bar switches between **Read** and **Code**. Code fills the screen with the editor, Run and output, and Read returns to where the learner stopped. Long coding sessions on a phone are still not a goal.

### Dark mode

- Every page is light at first, whatever the device's setting is. A switch at the top of every page changes it to dark and back.
- The choice is saved in the browser as `ldp:theme`, and only while it's dark.
- The editor and other dark areas look the same in both. Diagrams and the picture of a lesson have a dark version.

### Color schemes for code

- A list above the editor changes the colors of code: Midnight (the site's own), Gruvbox, Monokai or Dracula. It covers the editor, the output and all code in lessons, the practice page and the diagram guide. The home page keeps its own colors.
- It doesn't depend on light or dark mode. A choice is saved as `ldp:code-scheme`, unless it's Midnight.
- Some colors are lighter than in the original schemes, because all text needs a contrast of at least 4.5 to 1.

### Home page (`/`)

- The bar at the top stays while scrolling. It's part of the Hero at first, and then a slim solid bar. It marks the section that is on the screen. Nothing else is added or moved while scrolling. The headers of the other pages stay at the top too.
- The top has the headline, one main button, and a lesson in a window: messy code and the fix side by side, the steps of the lesson and the output. From 1024 px, all of it fits on the first screen and fills it. On larger screens, such as 1920 × 1080, everything in it grows along. Below 768 px, the fix is under the messy code.
- The fix is typed once it comes into view. The messy lines it replaces are crossed out as their new versions are typed, and the output appears at the end. "Play again" repeats it. With reduced motion, it's already finished. Nothing on the home page runs code: the output is prepared, and the window has no Run button. The lessons run code.
- From 1024 px, the window leans back a little and stands up while scrolling.
- One strip shows the four steps of a lesson (Problem, Pattern, Fix, Compare), with the shortened code of the Observer lesson. All steps are in view and one is open. A closed one shows its title only. The colors go from messy to fixed, and a parcel travels to the step that was opened. From 1024 px the steps are next to each other, below that on top of each other. In the second step, visitors choose who listens to the parcel tracker, and see who hears the news.
- For visitors who don't know any pattern by name yet, a list of six everyday problems comes before the patterns. The chosen one is answered right next to it, or below it on phones, with the one or two patterns that help, when to use which, and links to their lessons.
- All 22 patterns are tiles, grouped by category, with search. On phones, they're rows. Above them, each category has a link to its group that shows the progress there.
- Each drawing acts out its pattern when somebody points at it. On touch screens, it follows the scrolling.
- Sections rise into place while scrolling, and a pattern's drawing moves from its tile to its lesson and back. Only CSS and the browser's own transitions do this, so browsers without them show everything at once. Nothing keeps moving by itself, and none of it runs when the system asks for reduced motion.
- Three questions from the practice page can be answered in a small deck of cards, with shorter code. Like the practice page, it never calls an answer wrong.

### Look

What each color, spacing and button is for. New parts of the site choose from this list.

| Color | Meaning |
|---|---|
| Teal, violet and rust | The categories Creational, Structural and Behavioral. Nothing else uses violet or rust. |
| Amber | The main action, and where the visitor is: the current step, section or answer on a dark area |
| Coral and mint, on dark areas | Messy code and fixed code. Teal check marks in the Hero's lesson window mean done. |
| Ink on light, near white in dark mode | Text, and what was picked outside dark areas, as in the small class diagram |
| Navy | Dark areas: the bar at the top, the editor, the practice cards and the end of the home page. Only the Hero is darker, with a warm light. |
| Blue | Keyboard focus |

- **Edges:** the bar and all sections of the home page are 72rem wide, with 1.5rem at the sides. Only the Hero's content grows with the screen.
- **Space above and below a section, from 1024 px:** 6rem. The questions have 4rem, to fit on one screen.
- **Font sizes on the home page, below the Hero:** 48 px for section titles (36 on phones), 24 for titles within a section, 18 for a section's intro and for items such as a pattern or a problem, 16 for text, 14 for small text, and 11 to 13 for code. `e2e/type-scale.spec.ts` checks this. The Hero has sizes of its own, because it grows with the screen.
- **Heights:** on a 1080p monitor, all of the four lesson steps fit below the bar.
- **Main button:** `components/mainButton.ts` is the only place that styles amber buttons, in five sizes. Other actions are plain links or quiet buttons.

### Practice page (`/practice/:number`)

"Which pattern fits?" helps learners recognize when a pattern is useful, which the lessons can't teach one at a time.

- There are 25 questions, one per pattern plus three where no pattern is needed. One is shown at a time.
- A question shows a short piece of Java code, what is about to change, and four choices in alphabetical order.
- The answer explains all four choices and links to the lesson. A second choice that can be defended is marked "Also reasonable". The page never calls a choice wrong.
- There are no scores, streaks or timers, and nothing is saved. The address keeps the learner's place, and a bar shows which questions were answered, but not how.
- After the last question, the page lists the lessons of patterns the learner didn't recognize, and leads to the first question that is still open.
- Scenarios are new, not taken from the lessons. `npm run check:lessons` compiles the code and checks that every pattern is covered.

### Diagram guide (`/diagrams`)

Explains how to read the class diagrams, for learners who don't know UML. Every diagram in a lesson links to it, in a new tab. The home page has a small diagram below the questions, where picking a line of Java shows it in the drawing, and a link to the guide.

- Each symbol that the lessons use has a picture and a small Java example. A short table explains other common UML symbols.
- The diagrams follow UML: a dashed line with a triangle means "implements", a solid one means "extends". As a simplification, every kind of use is a solid line with an open arrow.

### Lesson content

Each pattern has one full lesson and two extra examples. An extra example shows the pattern in a different situation, or a different variant of it, and has four sections: **Problem**, **How the pattern fits**, **Your task** and **What changed**.

Every lesson has the same five sections: **Problem**, **Pattern idea** (with an original diagram), **Your task**, **What changed** (a walkthrough of the solution), and **When to use it, and when not to**.

- Text, code, scenarios and diagrams are original. Nothing is copied or closely paraphrased from refactoring.guru.
- Starter code must compile, run and show a believable problem, not a strawman.
- Every task has one or two hints, placed before "Go further". The first points at the step where people get stuck, the second shows the shape of the code with the important part left out. `npm run check:lessons` checks that they're there.
- Each lesson takes about 15 to 30 minutes.

### Saved progress

Stored in `localStorage` under `ldp:v1:<slug>`, or `ldp:v1:<slug>/2` and `/3` for the extra examples: the learner's files, done state, whether that was counted, the lesson version and the last update time. The only other keys are `ldp:theme`, for a chosen dark mode, and `ldp:code-scheme`, for chosen colors of code.

- Edits save within 1 second of the last keystroke.
- If a lesson is updated after a learner started it, their code is kept and they're offered a reset.
- If storage is full or blocked, the lesson still works and shows a notice that progress won't be saved.

## Architecture

```
Internet ──> nginx ──/──────> static React build
               └──/api/──> api (Spring Boot)
                              │ private network
                              v
                           runner (Spring Boot) ──> one throwaway sandbox
                                                    container per run
```

| Component | Responsibility | Must not |
|---|---|---|
| **nginx** | Serve the site, proxy `/api`, limit rates and body size | Expose the runner |
| **api** | Validate input, limit concurrency, queue, map results | Run learner code or access the Docker socket |
| **runner** | Start, time out and clean up sandbox containers | Be reachable from the internet, or build Docker options from request data |
| **sandbox** | Compile and run one submission, then disappear | Have network access, secrets or host mounts |

The runner needs the Docker socket, which effectively gives it root on the VPS. This is the largest risk in the design. That's why it is a separate service with one narrow operation and no public route.

### Run API

`POST /api/runs`

```json
{
  "files": [
    { "name": "Main.java", "content": "public class Main { ... }" }
  ]
}
```

A completed run returns `200`, even when the learner's code fails:

```json
{
  "status": "COMPILE_ERROR",
  "stdout": "",
  "stderr": "Main.java:3: error: ';' expected",
  "exitCode": 1,
  "durationMs": 1240,
  "truncated": false
}
```

`status` is one of `SUCCESS`, `COMPILE_ERROR`, `RUNTIME_ERROR`, `TIMEOUT` or `MEMORY_LIMIT`. `exitCode` is `null` when the run was killed.

| HTTP status | When |
|---|---|
| `400` | Bad file name, missing `Main.java`, or too many files |
| `413` | Request too large |
| `429` | Rate limit reached |
| `503` | Queue full or runner unavailable |

Error responses use Spring's `ProblemDetail` format. `GET /api/health` reports whether the api and runner are up.

**Input rules:** 1 to 20 files, 64 KB in total, unique names matching `[A-Z][A-Za-z0-9_]*\.java`, and no folders or packages.

### Lesson count API

Totals only. No identifier, IP address or time is stored, so nobody can be recognized from them.

- `POST /api/lessons/{slug}/done` adds one to a lesson's total and returns `204`. Unknown lessons get `404`.
- `GET /api/lessons/done` returns `{"total": 3, "lessons": {"strategy": 2, "observer": 1}}`.

The browser sends this once per lesson, the first time it is marked as done, and remembers that in `counted`. If it fails, the learner notices nothing. Totals are kept in one small file on a Docker volume, so no database is needed.

### Limits

Starting values. All are configurable, and must be tested on the VPS before launch.

| Limit | Value |
|---|---|
| Concurrent runs | 2 |
| Queue | 10 waiting, 15 seconds at most |
| Time per run, including compilation | 10 seconds |
| Memory per sandbox | 512 MB, no swap |
| CPU per sandbox | 1 vCPU |
| Processes and threads per sandbox | 128 |
| Writable temp space | 32 MB, in memory |
| Combined output | 64 KB, then truncated |
| Rate per IP address | 10 runs per minute, burst of 5 |

**Memory budget:** nginx 64 MB, api 512 MB, runner 384 MB, and two sandboxes at 1,024 MB. That's about 2 GB of the roughly 5 GB free. CPU will be the bottleneck.

### Sandbox rules

Each run uses a new container from a prebuilt Java 21 image, with:

- No network (`--network none`) and no host mounts. Source files are sent through standard input.
- A non-root user, read-only filesystem, all capabilities dropped and `no-new-privileges`.
- The limits above, enforced from outside the container.
- The gVisor runtime (`runsc`). Its default platform doesn't need KVM, but it requires Linux 5.9+ on x86_64 or ARM64.
- Removal after every run, including timeouts. The runner also removes leftover sandboxes when it starts.

If gVisor can't run on the VPS, falling back to Docker's default runtime needs the owner's explicit approval, because the site would then rely on the shared host kernel for isolation.

### Privacy

- No accounts, cookies or third-party trackers.
- Submitted code is never logged or stored after the run.
- This project's nginx logs only shortened IP addresses, such as `203.0.113.0`. The VPS's own nginx, which handles HTTPS for all sites there, keeps its existing log settings.
- Lesson totals are anonymous.

## Environments

Three Compose files: `compose.yaml` holds what both environments share, and one small file per environment adds the rest.

| | Development (`compose.dev.yaml`) | Production (`compose.prod.yaml`) |
|---|---|---|
| **Frontend** | Vite dev server with live reload | Static build served by nginx |
| **`/api` routing** | Vite proxy | nginx |
| **Backend** | Source mounted, restarts on change | Prebuilt images |
| **Images** | Built locally | Pulled from GitHub Container Registry by commit SHA |
| **Open ports** | Web and api, on `127.0.0.1` only | nginx only, on `127.0.0.1:3200`, behind the VPS's own nginx |
| **Sandbox runtime** | gVisor if installed, otherwise Docker's default | gVisor required |
| **Restart, memory limits, log rotation** | Off | On |

- Development may skip gVisor because only the developer's own code runs there. In production, the runner refuses to start without it.
- Settings that differ by environment come from environment variables. `.env.example` is committed and `.env` is not.

## CI/CD

GitHub Actions runs both pipelines.

### CI: every pull request and every push to `main`

| Job | Checks |
|---|---|
| **web** | Lint, type check, unit tests, build |
| **server** | `./mvnw verify` |
| **lessons** | `npm run check:lessons` |
| **sandbox** | Builds the image and runs the hostile code tests with gVisor |
| **e2e** | Starts the stack with production settings and runs Playwright |
| **compose** | Validates both Compose setups |

Work happens on feature branches, which are merged into `dev`. The owner checks `dev` by hand and then merges it into `main`. `main` is protected: changes arrive by pull request, and all jobs must pass before merging. See [CONTRIBUTING.md](../CONTRIBUTING.md).

### CD: after CI passes on `main`

1. Build the nginx (with the site), api, runner and sandbox images, and push them to GitHub Container Registry tagged with the commit SHA.
2. Connect to the VPS over SSH and run the deploy script with that SHA.
3. The script checks out that commit, pulls the images, restarts the stack and waits for `/api/health`.
4. If the health check fails, the script restores the previous version and the workflow is marked as failed.

Merging into `main` is the approval. Only the owner has write access, so only the owner can merge, including pull requests from other people. Before anyone else gets write access, require the owner's review on `main` or turn on approval for the `production` environment.

To roll back by hand, run the deploy workflow with an earlier SHA. Only one deployment runs at a time.

### Pipeline security

- The SSH key is used only for deployment. On the VPS it's restricted to the deploy script, which accepts only a full commit SHA, so a leaked key can't open a shell.
- The VPS host key is pinned, so the workflow can't be redirected to another server.
- Secrets live in the `production` environment. Pull request jobs, including those from forks, can't read them.
- Workflows get the minimum token permissions, and third-party actions are pinned to a commit SHA.

## Tech Stack

Versions were current on 2026-12-26. Pin exact versions in lockfiles. If two tools conflict, use the newest versions that work together.

| Area | Choice |
|---|---|
| Frontend | React 19, TypeScript 6 (`typescript-eslint` does not support 7 yet), Vite 8, Tailwind CSS 4, shadcn/ui, React Router 8 |
| Editor | CodeMirror 6 with `@codemirror/lang-java` |
| Lessons | MDX and plain `.java` files, bundled at build time |
| Backend | Java 21, Spring Boot 4.2, Maven Wrapper |
| Sandbox | Docker, gVisor, Eclipse Temurin 21 JDK image |
| Tests | Vitest, React Testing Library, Playwright, JUnit, Testcontainers |
| Deployment | Docker Compose, nginx stable, GitHub Actions, GitHub Container Registry |

## Commands

These are the commands the finished project must provide.

```bash
# Frontend (from web/)
npm ci
npm run dev
npm run build
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run check:lessons     # compiles and runs every starter and solution

# Backend (from server/)
./mvnw verify                          # build and test both services
./mvnw -pl api spring-boot:run
./mvnw -pl runner spring-boot:run

# Full stack, development (from the project root)
docker build -t ldp-sandbox:local sandbox
docker compose -f compose.yaml -f compose.dev.yaml up --build
docker compose -f compose.yaml -f compose.dev.yaml down

# Full stack, production (run on the VPS by the deploy workflow)
./deploy/deploy.sh <commit-sha>
docker compose -f compose.yaml -f compose.prod.yaml ps
docker compose -f compose.yaml -f compose.prod.yaml logs -f api runner
```

## Project Structure

```
web/                        React app
  src/pages/                Catalog and lesson pages
  src/components/           Shared components
  src/components/ui/        shadcn/ui components
  src/features/lesson/      Editor, output, tabs
  src/features/progress/    localStorage handling
  src/lib/                  API client and utilities
  e2e/                      Playwright tests
  scripts/                  Lesson checker
content/examples.json       Titles of the examples
content/practice/           Questions of the practice page, and their code
content/guide/              Pictures of the diagram guide
content/patterns/<slug>/    One folder per lesson, extra examples in 2/ and 3/
  lesson.mdx                Explanation and metadata
  diagram.svg               Original diagram, and diagram-dark.svg for dark mode
  starter/*.java            Messy code
  solution/*.java           Refactored code
  expected-output.txt       Output of the solution
server/
  api/                      Public Spring Boot API
  runner/                   Private Spring Boot runner
sandbox/                    Dockerfile and entry script
deploy/
  nginx/                    nginx configuration
  deploy.sh                 Deploy with health check and rollback
.github/workflows/
  ci.yml                    Checks for pull requests and main
  deploy.yml                Build images, deploy
docs/                       Spec, intent and deployment guide
compose.yaml                Shared services
compose.dev.yaml            Development additions
compose.prod.yaml           Production additions
.env.example                Documented settings, no secrets
```

Backend tests live in each module's `src/test/java`. Frontend unit tests sit beside the code as `*.test.ts(x)`.

## Code Style

**Java:** records for data, constructor injection, small classes, no Lombok.

```java
@RestController
@RequestMapping("/api/runs")
class RunController {

    private final RunService runService;

    RunController(RunService runService) {
        this.runService = runService;
    }

    @PostMapping
    RunResponse run(@Valid @RequestBody RunRequest request) {
        return RunResponse.from(runService.run(request.toSubmission()));
    }
}
```

**TypeScript:** strict mode, no `any`, named exports, function components, and state modeled so impossible combinations can't exist.

```tsx
type RunState =
  | { kind: "idle" }
  | { kind: "running" }
  | { kind: "finished"; result: RunResult }
  | { kind: "failed"; message: string };

export function OutputPane({ state }: { state: RunState }) {
  if (state.kind === "running") return <p role="status">Running…</p>;
  // ...
}
```

**Lesson code:** simple enough to read in a few minutes, realistic names (`Order`, `Invoice`, not `Foo`), standard library only, and predictable output with no random values or current time.

**Naming:** `PascalCase.tsx` for components, `camelCase.ts` for other modules, `kebab-case` for lesson slugs.

## Testing Strategy

| Level | Covers |
|---|---|
| **Unit** | Progress storage, input validation, queue limits, result mapping |
| **Component** | Tabs, reset confirmation, each output state |
| **Integration** | Runner against real sandbox containers |
| **Lessons** | Every starter and solution compiles and exits normally, and each solution matches `expected-output.txt` |
| **End to end** | Open lesson, edit, run, view solution, reload, find work intact |

**Coverage:** at least 80% of lines in `server/api`, `server/runner`, and the web `features/` folders. Every sandbox rule needs a test, whatever the percentage.

**Hostile code tests**, each of which must end cleanly without affecting the next run: infinite loop, fork or thread bomb, memory exhaustion, endless output, filling the disk, opening a network connection, reading environment variables and host files, and `System.exit`.

## Boundaries

**Always**
- Run lint, type checks and tests before each commit.
- Validate input in the api, even when the frontend already does.
- Test every change to sandbox settings against the hostile code tests.
- Update this spec before changing a decision recorded in it.

**Ask first**
- Adding a dependency, service or database.
- Loosening any limit or sandbox rule, or running production without gVisor.
- Changing the run API or the `localStorage` format.
- Deploying to production, or changing anything already running on the VPS.
- Changing CI/CD workflows, repository settings or secrets.

**Never**
- Run learner code in the api or runner process.
- Give the api the Docker socket, or expose the runner publicly.
- Copy text, code or diagrams from refactoring.guru.
- Commit secrets, or log submitted code.
- Remove or skip a failing test to get a passing build.
- Deploy a commit that hasn't passed CI.

## Success Criteria

### Ready to launch

- [ ] All 22 lessons are published with all five sections, and `npm run check:lessons` passes.
- [ ] At 1280×800, the explanation, editor, Run button and output are visible together without scrolling the page.
- [ ] A learner can go from the catalog to a first successful run with no sign-up, in at most 3 clicks.
- [ ] Edited code and done state survive a reload and a browser restart.
- [ ] Every hostile code test passes on the VPS, and no sandbox containers are left behind.
- [ ] With the server idle, 95% of starter runs finish within 5 seconds on the VPS.
- [ ] With 10 simultaneous runs, every request gets a result or a clear busy message, and the VPS's other services stay responsive.
- [ ] A port scan from outside shows no exposed api or runner port.
- [ ] Lighthouse scores on the catalog and one lesson are at least 90 for performance and accessibility on desktop.
- [ ] Everything works by keyboard, including leaving the code editor.
- [ ] On a clean machine with Docker, the development commands start the full stack, and a frontend edit appears without a restart.
- [ ] A pull request with a failing test can't be merged.
- [ ] A merge into `main` reaches the VPS with no manual steps there, and a deliberately broken release rolls back by itself.
- [ ] On a VPS with Docker and gVisor installed, following the deployment guide brings the site up over HTTPS.

### Six months after launch

- [ ] Lessons have been marked as done at least 75 times in total.
- [ ] At least 5 people the author doesn't know say it was clearer than reading alone.

## Out of Scope (Deferred)

| Idea | Why it's deferred |
|---|---|
| Accounts and syncing across devices | Adds sign-up friction and personal data |
| Automatic checking or grading | The page compares output, but doesn't judge the code. Output can't show whether a pattern was used, and structural tests multiply the work per lesson |
| Side-by-side diff with the solution | Switching tabs is enough for V1 |
| Keyboard input for programs | Lessons don't need it |
| Java basics lessons | The audience already knows them |
| Other programming or site languages | Multiplies the content work |
| Comfortable coding on phones | Desktop comes first |
| Shareable code links | Needs storage and moderation |

## Risks

| Risk | Response |
|---|---|
| Learner code escapes the sandbox and reaches the VPS | gVisor, strict limits, private runner, hostile code tests |
| gVisor doesn't work on the VPS or makes Java too slow | Test this first, before building anything on top of it |
| Writing 22 original lessons stalls the project | Finish one lesson end to end, settle the format, then write in batches |
| Traffic spikes slow the VPS's other apps | Two concurrent runs, a short queue, CPU and memory caps |
| A leaked key or malicious workflow change reaches the VPS | Restricted SSH key, protected `main` that only the owner can merge into, deployment secrets limited to `main`, pinned actions |

## Settled Questions

Answered by the owner on 2026-12-26, or checked directly.

1. **Measuring success:** an anonymous count of finished lessons, plus a feedback link.
2. **Ports on the VPS:** its own nginx already serves other sites on 80 and 443. This project sits behind it on `127.0.0.1:3200`.
3. **Domain:** `design-patterns.imans.dev`, which already points to the VPS.
4. **VPS system:** Linux 7.0 on x86_64, with gVisor already registered in Docker.
5. **Repository:** `imansyaefulloh/learn-design-patterns-with-java` on GitHub, public.

# Tasks: Learn Design Pattern with Java — V1

Order, decisions and risks: [plan.md](plan.md). Requirements: [SPEC.md](../SPEC.md).

**Every task is done only when** its criteria are met, lint, type checks and tests pass for the code it touched, and the spec still matches what was built. **[You]** marks tasks that need the owner's action or access.

## Phase 1: Prove the sandbox

### [x] T1: Set up the repository
Initialize git and the basic project files.
- [x] `git status` is clean after the first commit, which includes the docs.
- [x] `.env`, build output and dependency folders are ignored.
- [x] `README.md` says what the project is and links to the spec.

**Verify:** `git status --short` prints nothing, and `git check-ignore .env web/node_modules server/api/target` lists all three.
**Depends on:** none · **Size:** S · **Files:** `.gitignore`, `README.md`

### [x] T2: Build the sandbox image
Create a Java 21 image that reads a submission from standard input, compiles it, runs `Main`, and reports whether compiling or running failed.
- [x] A valid program, a compile error and an exception each produce a distinguishable result.
- [x] It works with no network, a read-only filesystem, a non-root user, no capabilities and only the 32 MB temp space.
- [x] It works within 512 MB of memory and 128 processes.

**Verify:** `docker build -t ldp-sandbox:local sandbox && sandbox/test.sh` passes all three cases with those restrictions on.
**Depends on:** T1 · **Size:** M · **Files:** `sandbox/Dockerfile`, `sandbox/entrypoint.sh`, `sandbox/test.sh`

### [ ] T3: Test gVisor on the VPS [You]
Install gVisor on the VPS and measure real runs before anything depends on it. Reloading Docker affects a server with other apps, so agree on the timing first.
- [ ] `sandbox/test.sh` passes on the VPS with the `runsc` runtime.
- [ ] Times for 20 runs one at a time, and 20 runs two at a time, are recorded with and without gVisor.
- [ ] The go or no-go decision is written down with those numbers.

**Verify:** on the VPS, `docker run --rm --runtime=runsc hello-world` works, and the decision record contains the timings.
**Depends on:** T2 · **Size:** S · **Files:** `sandbox/bench.sh`, `docs/decisions/0001-sandbox-runtime.md`

### Checkpoint A: sandbox decision
- [ ] gVisor works on the VPS, and 95% of single runs finish within 5 seconds.
- [ ] If not, stop and agree on a different approach before T5.

## Phase 2: First code run in the browser

### [x] T4: Scaffold the two backend services
Create the Maven project with separate `api` and `runner` Spring Boot modules.
- [x] Both services start on different ports.
- [x] Each has one passing test.
- [x] The Maven Wrapper is included, so Maven doesn't need to be installed.

**Verify:** `cd server && ./mvnw verify`
**Depends on:** T1 · **Size:** M · **Files:** `server/pom.xml`, `server/api/pom.xml`, `server/runner/pom.xml`, one application class per module

### [x] T5: Run a submission in a sandbox
Give the runner one internal endpoint that starts a sandbox container and returns the result.
- [x] Valid code, a compile error and an exception return `SUCCESS`, `COMPILE_ERROR` and `RUNTIME_ERROR` with the right output.
- [x] A test confirms the container has every option in the spec's sandbox rules.
- [x] Request data reaches the container only through standard input, never as a Docker option.

**Verify:** `./mvnw -pl runner verify` runs against real containers.
**Depends on:** T2, T3, T4 · **Size:** M · **Files:** `server/runner/`: `RunController`, `SandboxRunner`, `SandboxProperties`, `RunResult`, `SandboxRunnerIT`

### [x] T6: Enforce run limits and cleanup
Add the limits that need the runner's control.
- [x] An infinite loop returns `TIMEOUT` at about 10 seconds, memory exhaustion returns `MEMORY_LIMIT`, and output stops at 64 KB with `truncated: true`.
- [x] No sandbox container remains after any outcome, and leftovers are removed at startup.
- [x] The runner never runs more than 2 at once, and with `SANDBOX_REQUIRE_GVISOR=true` it refuses to start without gVisor.

**Verify:** `./mvnw -pl runner verify`, then `docker ps -a --filter label=ldp.sandbox` lists nothing.
**Depends on:** T5 · **Size:** M · **Files:** `server/runner/`: `SandboxRunner`, `OutputCollector`, `SandboxCleaner`, `RuntimeCheck`, `RunLimitsIT`

### [x] T7: Add hostile code tests
Turn the spec's list of attacks into automated tests.
- [x] Every attack in the spec's testing section has a test.
- [x] After each attack, a normal program still runs correctly.
- [x] The suite can run with either runtime, chosen by an environment variable.

**Verify:** `SANDBOX_RUNTIME=runsc ./mvnw -pl runner verify -Dgroups=hostile`
**Depends on:** T6 · **Size:** M · **Files:** `server/runner/src/test/`: `HostileCodeIT`, sample attack programs

### [x] T8: Add the run API
Add `POST /api/runs`, which validates input and passes it to the runner.
- [x] Each input rule in the spec has a test that returns `400` or `413` as `ProblemDetail`.
- [x] Valid requests return the response format in the spec.
- [x] A test confirms that submitted code never appears in the logs.

**Verify:** `./mvnw -pl api verify`, plus one `curl` against both running services.
**Depends on:** T5 · **Size:** M · **Files:** `server/api/`: `RunController`, `RunRequest`, `RunService`, `RunnerClient`, tests

### [x] T9: Add the queue and health check
Protect the runner from bursts and report service health.
- [x] With 2 runs active, the next 10 wait. Further requests, or waits over 15 seconds, get `503`.
- [x] An unreachable runner returns `503`, not `500`.
- [x] `GET /api/health` reports the state of both services.

**Verify:** `./mvnw -pl api verify`, including a test with 13 simultaneous requests and a slow fake runner.
**Depends on:** T8 · **Size:** M · **Files:** `server/api/`: `RunQueue`, `HealthController`, `RunService`, tests

### [x] T10: Scaffold the web app
Set up React, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router and Vitest.
- [x] `/` and `/patterns/:slug` show placeholder pages.
- [x] Every frontend command in the spec exists, except `test:e2e` and `check:lessons`.
- [x] TypeScript runs in strict mode, and lint rejects `any`.

**Verify:** `cd web && npm ci && npm run lint && npm run typecheck && npm test && npm run build`
**Depends on:** T1 · **Size:** M · **Files:** `web/` configuration, `src/App.tsx`, two page files

### [x] T11: Add the development Compose setup
Start everything locally with one command and live reload.
- [x] The spec's development commands start all services, and `/api/health` works through the Vite proxy.
- [x] A frontend edit appears without a restart, and a backend edit restarts that service.
- [x] Only web and api are reachable, and only on `127.0.0.1`.

**Verify:** start the stack, run `curl localhost:5173/api/health`, edit a file on each side, and check `docker compose ps` for ports.
**Depends on:** T9, T10 · **Size:** M · **Files:** `compose.yaml`, `compose.dev.yaml`, `.env.example`, `web/vite.config.ts`

### [x] T12: Define the lesson format
Load lessons from `content/patterns/<slug>/`, starting with a short draft of Strategy.
- [x] Metadata covers title, category, summary, order and version. A missing field fails the build or tests.
- [x] The app can load the explanation, starter files and solution files for `strategy`.
- [x] All 22 patterns are listed with category and order. Unwritten ones are marked as not available yet.

**Verify:** `npm test` covers the loader, and `npm run build` succeeds.
**Depends on:** T10 · **Size:** M · **Files:** `web/src/features/lesson/lessons.ts`, its test, `web/src/features/lesson/patterns.ts`, `web/vite.config.ts`, `content/patterns/strategy/`

### [x] T13: Add the lesson checker
Write `npm run check:lessons`.
- [x] It compiles and runs every starter and solution with Java 21, and compares solution output with `expected-output.txt`.
- [x] It fails if a required section, diagram or file is missing, or if a file breaks the run API's input rules.
- [x] Errors name the lesson and file.

**Verify:** it passes on a valid sample, and fails clearly on samples with a compile error, wrong output and a missing section.
**Depends on:** T12 · **Size:** S · **Files:** `web/scripts/check-lessons.ts`, its test

### [x] T14: Build the lesson page layout
Show the explanation, code and output panes together.
- [x] At 1280×800, all three panes and the Run button are visible without scrolling the page.
- [x] Panes can be resized, and explanation and output scroll on their own.
- [x] An unknown lesson shows a helpful "not found" page.

**Verify:** `npm test`, then check `/patterns/strategy` in a browser at 1280×800.
**Depends on:** T12 · **Size:** M · **Files:** `web/src/pages/LessonPage.tsx`, `web/src/features/lesson/`: `LessonLayout.tsx`, `Explanation.tsx`, tests

### [x] T15: Add the code editor with file tabs
Edit the starter files with Java highlighting.
- [x] Switching tabs keeps each file's edits.
- [x] Keyboard users can leave the editor, and the page tells them how.
- [x] The editor loads only on lesson pages, not on the catalog.

**Verify:** `npm test`, a keyboard check in the browser, and separate editor files in the `npm run build` output.
**Depends on:** T14 · **Size:** M · **Files:** `web/src/features/lesson/`: `CodeEditor.tsx`, `FileTabs.tsx`, `useWorkspace.ts`, tests

### [x] T16: Run code from the page
Connect the Run button to the API.
- [x] Run and Ctrl/Cmd+Enter execute the current code, and Run is disabled meanwhile.
- [x] Each run status, plus "too many runs", "server busy" and "can't connect", has its own plain-language message with a test.
- [x] Screen readers announce when a run starts and finishes.

**Verify:** `npm test`, then run a valid program, a compile error and an infinite loop in the development stack.
**Depends on:** T11, T15 · **Size:** M · **Files:** `web/src/lib/runApi.ts`, `web/src/features/lesson/`: `OutputPane.tsx`, `useRun.ts`, tests

### Checkpoint B: first code run
- [ ] From a clean checkout, one command starts the stack, and the Strategy draft can be edited and run.
- [ ] All hostile code tests pass.
- [ ] Owner tries it before work continues.

## Phase 3: Automated checks

### [ ] T17: Create the GitHub repository and core CI [You]
Create the repository, push, and run the web, server and lesson checks on every pull request and push to `main`. The owner confirms the account, name and visibility first.
- [x] The three jobs pass on `main`.
- [x] `main` accepts changes only through pull requests with passing checks.
- [x] Workflow permissions are read-only, and third-party actions are pinned to a commit SHA.

**Verify:** open a pull request with a deliberately failing test and confirm that merging is blocked.
**Depends on:** T7, T13, T16 · **Size:** S · **Files:** `.github/workflows/ci.yml`

### [ ] T18: Run sandbox tests in CI
Add jobs for the sandbox and Compose files.
- [x] CI installs gVisor and runs the hostile code tests with it.
- [x] CI validates the development Compose setup. T27 adds production.
- [x] Both jobs are required before merging.

**Verify:** the job log shows the `runsc` runtime, and weakening one sandbox option on a test branch fails the job.
**Depends on:** T17 · **Size:** S · **Files:** `.github/workflows/ci.yml`

## Phase 4: One complete lesson

### [x] T19: Show and run the solution
Add the **Your code** and **Solution** tabs.
- [x] The solution is read-only, and viewing it never changes the learner's code.
- [x] Run executes whichever is showing, and the output says which one ran.

**Verify:** `npm test`, then edit code, view and run the solution, and switch back in the browser.
**Depends on:** T16 · **Size:** M · **Files:** `web/src/features/lesson/`: `CodePane.tsx`, `useWorkspace.ts`, `OutputPane.tsx`, tests

### [x] T20: Add and delete files
Let learners create the new classes a pattern needs.
- [x] Invalid or duplicate names show a clear message, using the same rules as the API.
- [x] `Main.java` can't be deleted, and deleting any other file asks for confirmation.
- [x] A new class can be added and used in a successful run.

**Verify:** `npm test`, then add and run a new class in the browser.
**Depends on:** T16 · **Size:** S · **Files:** `web/src/features/lesson/`: `FileTabs.tsx`, `fileRules.ts`, tests

### [x] T21: Save code in the browser
Store work under `ldp:v1:<slug>`.
- [x] Edits save within 1 second and are restored after a reload.
- [x] Damaged saved data falls back to the starter code without crashing.
- [x] If storage is full or blocked, the lesson works and shows a notice.

**Verify:** `npm test`, including blocked, full and damaged storage, then reload in the browser.
**Depends on:** T20 · **Size:** M · **Files:** `web/src/features/progress/progressStore.ts`, its test, `web/src/features/lesson/useWorkspace.ts`, `web/src/components/StorageNotice.tsx`

### [x] T22: Add reset, done and lesson updates
Finish the lesson controls.
- [x] Reset asks for confirmation, then restores the starter code and keeps the done mark.
- [x] Done can be switched on and off, and survives a reload.
- [x] When a lesson's version changes, the learner's code is kept and a reset is offered.

**Verify:** `npm test`, then raise the Strategy version and confirm the offer appears.
**Depends on:** T21 · **Size:** M · **Files:** `web/src/features/lesson/`: `LessonActions.tsx`, `UpdateNotice.tsx`, `useWorkspace.ts`, `progressStore.ts`, tests

### [x] T23: Build the catalog page
List all 22 patterns by category.
- [x] Each group shows its patterns in order, with summaries and done marks.
- [x] Overall progress reads like "4 of 22 done".
- [x] Unwritten lessons are labeled "Coming soon" and can't be opened.

**Verify:** `npm test`, then mark Strategy as done and see it on the catalog.
**Depends on:** T22 · **Size:** M · **Files:** `web/src/pages/CatalogPage.tsx`, `web/src/components/PatternCard.tsx`, tests

### [ ] T24: Finish the Strategy lesson and authoring guide
Complete the model lesson, about calculating shipping costs, and write down how to make more.
- [x] All five sections, an original diagram, starter and solution are complete.
- [x] The guide covers structure, tone, code rules, originality and a review checklist.
- [ ] Someone who knows Java basics can finish it in 15 to 30 minutes.

**Status:** written. The owner still needs to work through the lesson as a learner.

**Verify:** `npm run check:lessons`, then the owner works through the lesson as a learner.
**Depends on:** T13, T19 · **Size:** M · **Files:** `content/patterns/strategy/`, `docs/authoring-guide.md`

### [x] T25: Support small screens and keyboards
- [x] Below 1024 px, panes stack and nothing scrolls sideways at 375 px, apart from code.
- [x] Every action works by keyboard with visible focus, including resizing panes and leaving the editor.
- [x] Automated accessibility checks report no serious problems on either page.

**Verify:** check both pages at 375, 1024 and 1280 px, complete a lesson without a mouse, and run axe.
**Depends on:** T19, T22, T23 · **Size:** M · **Files:** `LessonLayout.tsx`, `CatalogPage.tsx`, `web/src/index.css`

### Checkpoint C: lesson format approved
- [ ] The whole learner journey works: catalog, edit, run, solution, done, reload.
- [ ] **Owner approves the Strategy lesson and the authoring guide.** Changing the format later means editing 22 lessons.

## Phase 5: Production

### [x] T26: Build the nginx image
Serve the site and proxy the API.
- [x] Opening or reloading `/patterns/strategy` directly works, and assets are cached.
- [x] Rate and size limits return `429` and `413` as JSON the web app understands, based on the visitor's real IP address.
- [x] Security headers are set, search engines are told not to index the site yet, and the proxy waits long enough for a queued run (at least 30 seconds).

**Verify:** build and start the image, then use `curl` to check the page, headers, an oversized request and 20 quick requests.
**Depends on:** T9, T16 · **Size:** M · **Files:** `deploy/nginx/Dockerfile`, `deploy/nginx/nginx.conf`, `web/src/lib/runApi.ts`

### [ ] T27: Add the production Compose setup
Run prebuilt images with production limits.
- [x] Only nginx has an open port. The runner is on a private network and is the only service with the Docker socket.
- [ ] Memory limits, restarts, health checks and log rotation match the spec, with logs kept for no more than 14 days.
- [x] The stack fails to start without gVisor, and CI validates this setup too.

**Status:** everything works except the age limit on logs. Docker limits them by size (30 MB per service), not by days.

**Verify:** start it locally with gVisor, run a lesson, check `docker compose ps` for ports, and confirm the api container has no Docker socket.
**Depends on:** T7, T26 · **Size:** M · **Files:** `compose.prod.yaml`, `server/Dockerfile`, `.env.example`, `.github/workflows/ci.yml`

### [ ] T28: Add end-to-end tests to CI
Test the learner journey against the production setup.
- [x] One test covers: open a lesson, edit, run, view the solution, mark as done, reload, and find the work intact.
- [x] Others cover a compile error and a timeout.
- [x] The job is required before merging and saves traces when it fails.

**Verify:** `npm run test:e2e` passes locally and in CI, 3 times in a row.
**Depends on:** T17, T24, T25, T27 · **Size:** M · **Files:** `web/playwright.config.ts`, `web/e2e/lesson.spec.ts`, `.github/workflows/ci.yml`

### [x] T29: Write the deploy script
Deploy one commit, and recover if it fails.
- [x] It accepts only a full commit SHA and rejects everything else.
- [x] It pulls every image, including the sandbox, before restarting anything.
- [x] If the health check fails, the previous version is restored and the script reports failure.

**Verify:** `deploy/test-deploy.sh` covers a good release, a broken release and malicious input such as `abc; rm -rf /`.
**Depends on:** T27 · **Size:** S · **Files:** `deploy/deploy.sh`, `deploy/test-deploy.sh`

### [ ] T30: Add the deploy workflow
Build, wait for approval, then deploy.
- [ ] It starts only after CI passes on `main`, or by hand with an earlier SHA that has passed CI.
- [ ] Images are tagged with the commit SHA, and only one deployment runs at a time.
- [ ] Deployment secrets are available only after approval, and the VPS host key is pinned.

**Verify:** merge a small change, see the images published, and confirm the workflow waits for approval.
**Depends on:** T18, T28, T29 · **Size:** S · **Files:** `.github/workflows/deploy.yml`

### [ ] T31: Prepare the VPS and deploy [You]
Set up the deploy user, SSH key, domain and HTTPS, then make the first release. Existing apps on the VPS stay untouched unless the owner agrees.
- [ ] The site works over HTTPS, and certificates renew automatically.
- [ ] The deploy key can only run the deploy script. Asking for a shell is refused.
- [x] The deployment guide covers setup, release, rollback and logs.

**Status:** the guide is written. The setup itself waits for the owner.

**Verify:** approve a release and open the site, run `ssh` with the deploy key, then release a deliberately broken version and watch it roll back.
**Depends on:** T3, T30 · **Size:** S · **Files:** `docs/deployment.md`, `deploy/nginx/nginx.conf`

### [ ] T32: Test load and tune limits on the VPS [You]
Confirm the limits on real hardware, at a quiet time.
- [ ] With the server idle, 95% of starter runs finish within 5 seconds.
- [ ] With 10 simultaneous runs, each gets a result or a clear busy message, and the other apps stay responsive.
- [ ] Final limits are recorded in the spec.

**Status:** `deploy/load-test.sh` is ready and works locally.

**Verify:** `deploy/load-test.sh` reports the timings, with the VPS's CPU and memory watched during the run. The test must allow for the rate limit.
**Depends on:** T31 · **Size:** S · **Files:** `deploy/load-test.sh`, `docs/SPEC.md`

### Checkpoint D: live with one lesson
- [ ] The site is live over HTTPS and hidden from search engines.
- [ ] Release and rollback both work from GitHub.
- [ ] Owner reviews before launch work continues.

## Phase 6: The other 21 lessons

Each lesson is its own task, and all of them share these details.

- [ ] It follows the authoring guide, with all five sections and an original diagram.
- [ ] The starter shows a believable problem, and the solution clearly fixes it without changing what the program is meant to do.
- [ ] "When not to use it" is honest and specific.

**Verify:** `npm run check:lessons` passes, both versions run on the site, and the guide's review checklist is complete.
**Depends on:** T24 · **Size:** M · **Files:** `content/patterns/<slug>/`

The scenarios are proposals, chosen to avoid refactoring.guru's own examples as far as I know them. Confirm that when writing each lesson.

### Creational

- [x] **T33: Factory Method:** import jobs that each create the right file parser
- [x] **T34: Abstract Factory:** matching tax and invoice rules for each country
- [x] **T35: Builder:** a flight search with many optional filters
- [x] **T36: Prototype:** copying and adjusting exam templates
- [x] **T37: Singleton:** one shared ticket number dispenser, including why it's often a poor choice

**Checkpoint E:** [ ] owner reviews the creational lessons.

### Structural

- [x] **T38: Adapter:** using an old courier's API through a new shipping interface
- [x] **T39: Bridge:** alert types and delivery channels that vary separately
- [x] **T40: Composite:** total duration of a course made of modules and lessons
- [x] **T41: Decorator:** parcels with insurance, gift wrap and tracking
- [x] **T42: Facade:** booking a clinic visit across several systems
- [x] **T43: Flyweight:** a stadium seat map with thousands of similar seats
- [x] **T44: Proxy:** caching slow exchange rate lookups

**Checkpoint F:** [ ] owner reviews the structural lessons.

### Behavioral

- [x] **T45: Chain of Responsibility:** expense approval by amount
- [x] **T46: Command:** warehouse robot moves with undo
- [x] **T47: Iterator:** walking through paged transaction history
- [x] **T48: Mediator:** bidders in an auction room
- [x] **T49: Memento:** restoring earlier versions of a budget plan
- [x] **T50: Observer:** package tracking updates
- [x] **T51: State:** a library book moving between available, reserved and on loan
- [x] **T52: Template Method:** end-of-day reports for different stores
- [x] **T53: Visitor:** valuation and care reports for a museum collection

**Checkpoint G:** [ ] owner reviews the behavioral lessons, and all 22 are available.

## Phase 7: Launch

### [x] T54: Measure completed lessons
The owner agreed to an anonymous total and a feedback link.
- [x] Marking a lesson as done adds to an anonymous total, with no identifier or IP address stored.
- [x] If counting fails, the learner notices nothing.
- [x] A feedback link is visible after finishing a lesson.

**Verify:** `./mvnw verify` and `npm test`, then mark a lesson as done and see the total rise by one.
**Depends on:** T22, T31 · **Size:** M · **Files:** `docs/SPEC.md`, one api controller and its test, `web/src/features/lesson/LessonActions.tsx`

### [ ] T55: Fix performance and accessibility gaps
- [x] Lighthouse scores at least 90 for performance and accessibility on desktop, for the catalog and one lesson.
- [x] Every page has a useful title and description.
- [x] No serious accessibility problems on any of the 22 lessons.

**Status:** measured on the production stack on a development machine: 100 for performance and accessibility on both pages. Repeat it on the live site.

**Verify:** run Lighthouse and axe against the live site.
**Depends on:** T32, T33–T53 · **Size:** M · **Files:** depends on the findings

### [ ] T56: Verify and launch [You]
- [ ] Every "Ready to launch" item in the spec is checked with evidence.
- [ ] Hostile code tests pass on the VPS, no sandbox containers remain, and an outside port scan shows no api or runner port.
- [ ] Search engines are allowed to index the site.

**Verify:** complete the spec's launch checklist, then visit the site from another network and device.
**Depends on:** T54, T55 · **Size:** S · **Files:** `docs/SPEC.md`, `deploy/nginx/nginx.conf`

### Checkpoint H: launched
- [ ] Owner gives final approval and announces the site.
- [ ] Set a reminder to check the six-month targets.

# Implementation Plan: Learn Design Pattern with Java — V1

Source spec: [docs/SPEC.md](../SPEC.md)
Task details and checkboxes: [todo.md](todo.md)
Status: awaiting approval

## Overview

Prove that learners' Java can run safely on the VPS, then build one complete lesson from browser to sandbox. Automate its checks and deployment next, and only then write the other 21 lessons. No lesson is written in bulk until the format has been approved.

## Dependency Graph

```
T1 repo
 ├─ T2 sandbox image ── T3 gVisor test on VPS (go / no-go)
 │        └────────────┐
 ├─ T4 server scaffold ┴─ T5 run code ─ T6 limits ─ T7 hostile tests
 │                             └─ T8 run API ─ T9 queue, health
 └─ T10 web scaffold ─ T12 lesson format ─ T13 lesson checker
          │                    └─ T14 layout ─ T15 editor
          └─ T11 dev Compose (needs T9)           │
                               T16 Run button <───┘ (needs T11)
                                     │
        T17, T18 CI <────────────────┤
        T19–T25 full lesson <────────┤
        T26–T32 production <─────────┘
                    │
        T33–T53 lessons (need T24, the approved format)
                    │
        T54–T56 launch
```

## Architecture Decisions

| Decision | Reason |
|---|---|
| Test gVisor on the VPS before building the runner | If it fails or is too slow, the sandbox design changes. Finding out late would be expensive. |
| The sandbox image compiles and runs in one container | One start-up per run, and compiling untrusted code is isolated too. |
| The runner starts containers from fixed options | Request data only ever travels through standard input, so it can't change how Docker is called. |
| The runner never downloads images | A missing image fails clearly instead of pulling something unexpected during a request. |
| The api owns the queue, and the runner also enforces the limit of 2 | A bug in one service can't overload the VPS. |
| Lessons are files, checked by a script | Content mistakes fail in CI, not in front of learners. |
| Deploy with one lesson, before writing the rest | Deployment problems show up early. The site stays hidden from search engines until all 22 lessons are ready. |

## Task List

Sizes: S is 1–2 files, M is 3–5. Generated scaffold files aren't counted. **You** marks tasks that need your action or access.

### Phase 1: Prove the sandbox

| Task | Size | Depends on |
|---|---|---|
| T1 Set up the repository | S | — |
| T2 Build the sandbox image | M | T1 |
| T3 Test gVisor on the VPS (**You**) | S | T2 |

**Checkpoint A:** go or no-go on gVisor.

### Phase 2: First code run in the browser

| Task | Size | Depends on |
|---|---|---|
| T4 Scaffold the two backend services | M | T1 |
| T5 Run a submission in a sandbox | M | T2, T3, T4 |
| T6 Enforce run limits and cleanup | M | T5 |
| T7 Add hostile code tests | M | T6 |
| T8 Add the run API | M | T5 |
| T9 Add the queue and health check | M | T8 |
| T10 Scaffold the web app | M | T1 |
| T11 Add the development Compose setup | M | T9, T10 |
| T12 Define the lesson format | M | T10 |
| T13 Add the lesson checker | S | T12 |
| T14 Build the lesson page layout | M | T12 |
| T15 Add the code editor with file tabs | M | T14 |
| T16 Run code from the page | M | T11, T15 |

**Checkpoint B:** edit and run a lesson in the browser.

### Phase 3: Automated checks

| Task | Size | Depends on |
|---|---|---|
| T17 Create the GitHub repository and core CI (**You**) | S | T7, T13, T16 |
| T18 Run sandbox tests in CI | S | T17 |

### Phase 4: One complete lesson

| Task | Size | Depends on |
|---|---|---|
| T19 Show and run the solution | M | T16 |
| T20 Add and delete files | S | T16 |
| T21 Save code in the browser | M | T20 |
| T22 Add reset, done and lesson updates | M | T21 |
| T23 Build the catalog page | M | T22 |
| T24 Finish the Strategy lesson and authoring guide | M | T13, T19 |
| T25 Support small screens and keyboards | M | T19, T22, T23 |

**Checkpoint C:** you approve the lesson format.

### Phase 5: Production

| Task | Size | Depends on |
|---|---|---|
| T26 Build the nginx image | M | T9, T16 |
| T27 Add the production Compose setup | M | T7, T26 |
| T28 Add end-to-end tests to CI | M | T17, T24, T25, T27 |
| T29 Write the deploy script | S | T27 |
| T30 Add the deploy workflow | S | T18, T28, T29 |
| T31 Prepare the VPS and deploy (**You**) | S | T3, T30 |
| T32 Test load and tune limits on the VPS (**You**) | S | T31 |

**Checkpoint D:** one lesson live over HTTPS, hidden from search engines.

### Phase 6: The other 21 lessons

| Tasks | Batch | Depends on |
|---|---|---|
| T33–T37 | Creational (5) | T24 |
| T38–T44 | Structural (7) | T24 |
| T45–T53 | Behavioral (9, as Strategy is already done) | T24 |

**Checkpoints E, F and G:** you review each batch.

### Phase 7: Launch

| Task | Size | Depends on |
|---|---|---|
| T54 Measure completed lessons | M | T22, T31, and your answer to question 1 |
| T55 Fix performance and accessibility gaps | M | T32, T33–T53 |
| T56 Verify and launch (**You**) | S | T54, T55 |

## What Can Run in Parallel

- After T1, the sandbox (T2–T3), backend scaffold (T4) and web work (T10, T12–T15) are independent.
- After T16, the lesson features (T19–T25) and nginx (T26) can proceed side by side.
- After Checkpoint C, lessons can be written alongside the production work. Each one lives in its own folder.
- T5 to T9 should stay in order, as they share the runner and API contract.

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| gVisor doesn't work or is too slow on the VPS | High | T3 decides this before the runner is built. A fallback needs your approval. |
| Learner code escapes the sandbox | High | T7 covers every sandbox rule, and T56 repeats the tests on the VPS. |
| Writing 21 lessons stalls the project | High | Approve the format first, use the authoring guide, and review in batches. |
| Java start-up under gVisor exceeds the 5-second target | Medium | Measured in T3 and again in T32. Tune JVM options before loosening any limits. |
| Newest tool versions don't work together (TypeScript 7, ESLint, Vite 8) | Medium | T10 settles this using the newest compatible versions, as the spec allows. |
| Existing apps on the VPS conflict over ports or CPU | Medium | Answer question 2 before T31, and test load in T32. |

## Open Questions

| # | Question | Needed by |
|---|---|---|
| 1 | Is an anonymous "lesson done" count plus a feedback link OK? This needs a small spec change, and one place to keep the totals. | T54 |
| 2 | Is anything already using ports 80 and 443 on the VPS? | T31 (ideally T26) |
| 3 | Which domain name will the site use? | T31 |
| 4 | What does `uname -rm` print on the VPS? | T3 |
| 5 | Which GitHub account and repository name, and is public OK? | T17 |

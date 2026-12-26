# 3. Sequences

[Overview](README.md) · Previous: [Activities](02-activities.md) · Next: [States](04-states.md)

Time runs from top to bottom. A solid arrow is a request, and a dashed one is its answer.

## Opening a lesson

The home page stays visible until the lesson is complete, so there's never an empty page in between.

```mermaid
sequenceDiagram
    actor L as Learner
    participant A as App
    participant Lo as LessonLoader
    participant W as web (nginx)
    participant S as localStorage

    L->>A: Point at a pattern's card
    A->>Lo: prepare("/patterns/strategy")
    par Editor and lesson page
        Lo->>W: GET /assets/LessonView-….js
        W-->>Lo: script
    and The lesson
        Lo->>W: GET /assets/lesson-strategy-….js
        W-->>Lo: text, starter code and solution
    end
    L->>A: Click
    A->>Lo: prepare("/patterns/strategy")
    Lo-->>A: ready, or loading for a moment longer
    A->>A: Fade from the old page to the new one
    A->>S: Read ldp:v1:strategy
    S-->>A: saved code and done mark, if any
    A-->>L: Lesson with the learner's code
```

If something can't be loaded, the page says so. The next visit tries again.

## Running code

```mermaid
sequenceDiagram
    actor L as Learner
    participant B as Browser (runApi)
    participant N as web (nginx)
    participant A as api
    participant R as runner
    participant D as Docker
    participant X as sandbox

    L->>B: Run
    B->>N: POST /api/runs with the files
    N->>N: Check size and rate
    N->>A: Pass on
    A->>A: validate()
    A->>A: Wait for a slot, 15 s at most
    A->>R: POST /internal/runs
    R->>R: Take a sandbox slot
    R->>D: docker run --rm --interactive …
    D->>X: Start a container
    R->>X: Files as a tar archive (standard input)
    X->>X: javac *.java
    X-->>R: "ldp:compiled" (standard error)
    X->>X: java Main
    X-->>R: Output, then exit code 0
    D->>X: Remove the container
    R->>R: Turn it into a result, free the slot
    R-->>A: 200 with SUCCESS and the output
    A-->>N: 200
    N-->>B: 200
    B->>B: Compare with the expected output
    B-->>L: Output and comparison
```

The line `ldp:compiled` tells the runner where compiling ended. Learner code only starts after it, so a crash can't pass for a compile error. The runner removes the line from the result.

Nothing is written to a disk on the way. The files travel through standard input, and the sandbox keeps them in memory.

## A program that never ends

```mermaid
sequenceDiagram
    participant A as api
    participant R as runner
    participant D as Docker
    participant X as sandbox

    A->>R: POST /internal/runs
    R->>D: docker run … --name ldp-run-(random id)
    D->>X: Start a container
    X->>X: java Main, in an endless loop
    Note over R: 10 seconds have passed
    R->>D: docker rm --force ldp-run-(random id)
    D->>X: Kill and remove
    R->>R: Keep the output so far, 64 KB at most
    R-->>A: 200 with TIMEOUT and no exit code
```

The runner removes the container by name. Ending only the `docker` command would leave the program running.

## A run that is turned away

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as web (nginx)
    participant A as api
    participant R as runner

    alt Too many runs from one address
        B->>N: POST /api/runs
        N-->>B: 429
        Note over B: "Wait a few seconds and try again."
    else A bad file name
        B->>N: POST /api/runs
        N->>A: Pass on
        A-->>B: 400 with the reason
        Note over B: Shows the reason
    else Two runs active and ten waiting
        B->>N: POST /api/runs
        N->>A: Pass on
        A-->>B: 503 at once
        Note over B: "The server is busy. Your code is safe."
    else The runner is down
        B->>N: POST /api/runs
        N->>A: Pass on
        A-xR: POST /internal/runs
        A-->>B: 503
        Note over B: "The server is busy. Your code is safe."
    end
```

## Editing and finishing a lesson

```mermaid
sequenceDiagram
    actor L as Learner
    participant V as LessonView
    participant W as useWorkspace
    participant S as localStorage
    participant A as api
    participant F as lesson-counts file

    L->>V: Type
    V->>W: edit("Main.java", …)
    Note over W: 0.4 s without another change
    W->>S: Write ldp:v1:strategy
    L->>V: Mark as done
    V->>W: toggleDone()
    opt First time, and it's a pattern's first example
        W-)A: POST /api/lessons/strategy/done
        A->>F: Add 1, write a new file, swap it in
    end
    W->>S: Write done = true, at once
    V-->>L: Next pattern, and another example
```

- Leaving the page saves the last keystrokes too.
- The learner doesn't wait for the count and never hears about it if it fails.
- The request says only which lesson was finished, not by whom.

## Starting the production stack

```mermaid
sequenceDiagram
    participant C as Docker Compose
    participant R as runner
    participant D as Docker
    participant A as api
    participant W as web

    C->>R: Start
    R->>D: docker info
    D-->>R: Installed runtimes
    alt gVisor is missing
        R-xC: Stop with an error
    else gVisor is there
        R->>D: Remove sandboxes left from before
    end
    C->>A: Start
    A->>A: Read the lesson totals
    loop Every 10 s
        C->>A: GET /api/health
        A->>R: GET /internal/health
        R->>D: docker image inspect (sandbox image)
        D-->>R: Found
        R-->>A: 200
        A-->>C: 200, so the api is healthy
    end
    C->>W: Start, now that the api is healthy
```

One health address checks the whole chain: api, runner, Docker and the sandbox image. The runner reuses an answer for 5 seconds, because anybody can ask for it.

## Releasing a version

```mermaid
sequenceDiagram
    actor O as Owner
    participant G as GitHub Actions
    participant C as Container registry
    participant S as Server (deploy.sh)
    participant P as Docker Compose

    O->>G: Merge dev into main
    G->>G: CI passes
    G->>G: Confirm that this commit passed CI on main
    G->>C: Push web, api, runner and sandbox images
    G->>O: Ask for approval
    O-->>G: Approve
    G->>S: SSH with nothing but the commit SHA
    S->>S: Is it a full SHA, and on main?
    S->>C: Download the images
    S->>P: Start the new version
    S->>P: GET /api/health, up to 15 times
    alt Healthy
        S->>S: Remember this SHA in .deployed
        S-->>G: Released
    else Not healthy
        S->>P: Start the previous version
        S-->>G: Failed
    end
```

The new images are downloaded before anything is stopped. If the download fails, the running version isn't touched.

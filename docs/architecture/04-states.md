# 4. States

[Overview](README.md) · Previous: [Sequences](03-sequences.md) · Next: [Deployment](05-deployment.md)

## Run, as the browser sees it

This is `RunState` in [`useRun.ts`](../../web/src/features/lesson/useRun.ts). It decides what the output pane shows.

```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> running: Run
    running --> finished: 200, whatever the result
    running --> failed: 4xx, 5xx or no connection
    finished --> running: Run
    failed --> running: Run
```

Pressing Run again while a run is active does nothing. Editing the code doesn't change the state, so the last output stays visible.

## A run on the server

```mermaid
stateDiagram-v2
    [*] --> Checked
    Checked --> Refused: breaks a rule (400 or 413)
    Checked --> Waiting: fewer than 12 runs admitted
    Checked --> Refused: queue full (503)
    Waiting --> Starting: slot free
    Waiting --> Refused: waited 15 s (503)

    state "In the sandbox" as Sandbox {
        Starting --> Compiling: files received
        Compiling --> Executing: ldp:compiled
    }

    Compiling --> Ended: compile error
    Executing --> Ended: program ends or crashes
    Sandbox --> Killed: 10 s in total
    Ended --> Removed: container removed (--rm)
    Killed --> Removed: container removed (docker rm)
    Removed --> [*]: result sent, slot free
    Refused --> [*]
```

Every path that starts a container ends in **Removed**. If the runner itself is stopped halfway, it removes the leftovers the next time it starts.

## The result of a run

How [`SandboxRunner`](../../server/runner/src/main/java/dev/ldp/runner/SandboxRunner.java) chooses the status, checked in this order:

```mermaid
stateDiagram-v2
    state finished <<choice>>
    state memory <<choice>>
    state broken <<choice>>
    state compiled <<choice>>
    state code <<choice>>

    [*] --> finished
    finished --> TIMEOUT: not finished in 10 s
    finished --> memory: finished
    memory --> MEMORY_LIMIT: exit code 137, or Java ran out of memory
    memory --> broken: otherwise
    broken --> SandboxException: not compiled, and code 0, 70 or 125 to 127
    broken --> compiled: otherwise
    compiled --> COMPILE_ERROR: no ldp#58;compiled
    compiled --> code: compiled
    code --> SUCCESS: exit code 0
    code --> RUNTIME_ERROR: any other code
```

`SandboxException` means that the sandbox failed, not the learner's code. The learner gets a `503` and the message that the server is busy.

## A learner's lesson

Saved per example in the browser. The home page counts **Done** examples and labels a pattern "In progress" when one is only **Started**.

```mermaid
stateDiagram-v2
    [*] --> Untouched
    Untouched --> Started: edit
    Started --> Untouched: reset
    Untouched --> Done: mark as done
    Started --> Done: mark as done
    Done --> Started: take the mark back, code edited
    Done --> Untouched: take the mark back, code not edited
    Done --> Done: edit or reset
```

A reset brings the starter code back but keeps the done mark.

### When a lesson changes later

```mermaid
stateDiagram-v2
    [*] --> UpToDate
    UpToDate --> Outdated: the lesson's version changed, and the code was edited
    Outdated --> UpToDate: reset to the new starter code
    Outdated --> UpToDate: keep my code
```

Someone who never edited the code always gets the newest starter code, so there's nothing to ask.

## The explanation of the solution

The section **What changed** gives the solution away, so it's closed at first.

```mermaid
stateDiagram-v2
    [*] --> Closed: lesson not done
    [*] --> Open: lesson already done
    Closed --> Open: its button or section link
    Closed --> Open: Solution or Compare tab
    Closed --> Open: mark as done
    Closed --> Open: found by the browser's search
```

It stays open until the learner leaves the lesson.

## A practice question

```mermaid
stateDiagram-v2
    [*] --> Asked
    Asked --> Answered: choose one of four
    Answered --> Asked: leave or reload the practice page
```

An answer can't be changed, but it's kept only while the page is open.

# 6. Data

[Overview](README.md) · Previous: [Deployment](05-deployment.md) · Next: [Classes](07-classes.md)

**There is no database.** The project stores data in three places, and none of them needs one:

| Data | Where | Written by | Kept |
|---|---|---|---|
| A learner's code and done marks | The learner's browser (`localStorage`) | The React app | Until the learner clears the browser's data |
| A chosen light or dark mode | The same browser, as `ldp:theme` | The React app | Until the choice matches the device again |
| Chosen colors of code | The same browser, as `ldp:code-scheme` | The React app | Until the site's own colors are chosen again |
| Totals of finished lessons | One file on the `lesson-counts` Docker volume | api | Until the volume is deleted |
| Lessons and practice questions | Files in [`content/`](../../content), built into the site | Authors, through pull requests | As long as the release |

The diagrams below look like database tables because that's a familiar way to show data. PK marks what identifies an entry, and FK what refers to another one.

## What is stored while the site is used

```mermaid
erDiagram
    PROGRESS ||--o{ SAVED_FILE : "files"
    LESSON_COUNT

    PROGRESS {
        string key PK "ldp:v1:strategy, or ldp:v1:strategy/2"
        boolean done "marked as done"
        boolean counted "never added to the totals again"
        int version "lesson version the code started from"
        string updatedAt "date and time in ISO format"
    }
    SAVED_FILE {
        string name PK "such as Order.java"
        string content "the learner's code"
    }
    LESSON_COUNT {
        string slug PK "such as strategy"
        long count "how often it was finished"
    }
```

**PROGRESS** and **SAVED_FILE** are one JSON text per example in the browser. **LESSON_COUNT** is one line per lesson in `lesson-counts.properties` on the server. Nothing connects the two: the totals contain no name, address or time.

What an entry in the browser looks like:

```json
{
  "files": [{ "name": "Main.java", "content": "public class Main { … }" }],
  "done": false,
  "version": 1,
  "updatedAt": "2026-12-27T10:15:00.000Z"
}
```

- `files` is `null` until the learner changes something, so they always get the newest starter code.
- Damaged entries are ignored, and the lesson starts fresh.
- The `v1` in the key leaves room for another format later.

## The content of the site

```mermaid
erDiagram
    PATTERN ||--|{ EXAMPLE : "has three"
    EXAMPLE ||--|{ CODE_FILE : "starter and solution"
    PATTERN ||--o| DIAGRAM : "first example only"
    QUESTION ||--|{ CHOICE : "has four"
    PATTERN |o--o{ CHOICE : "is offered as"

    PATTERN {
        string slug PK "such as strategy"
        string title
        string category "creational, structural or behavioral"
        string summary
    }
    EXAMPLE {
        string id PK "strategy, strategy/2 or strategy/3"
        string slug FK
        string title
        int version "raised when the starter code changes"
        mdx lesson "text, task and hints"
        text expectedOutput "what the solution prints"
    }
    CODE_FILE {
        string exampleId FK
        string kind "starter or solution"
        string name
        string content
    }
    DIAGRAM {
        string slug FK
        json source "diagram.json"
        svg picture "drawn from the source"
    }
    QUESTION {
        string id PK "such as print-queue"
        string change "what's about to happen"
        string answer "a pattern's slug, or none"
        text code "Shown.java"
    }
    CHOICE {
        string questionId FK
        string pattern FK "a pattern's slug, or none"
        string why
        boolean alsoFits "could be defended too"
    }
```

| Entry | Where it is |
|---|---|
| PATTERN | [`patterns.ts`](../../web/src/features/lesson/patterns.ts) |
| EXAMPLE | `content/patterns/<id>/lesson.mdx` and `expected-output.txt`. Titles are in [`examples.json`](../../content/examples.json) |
| CODE_FILE | `content/patterns/<id>/starter/` and `solution/` |
| DIAGRAM | `content/patterns/<slug>/diagram.json`, `diagram.svg` and `diagram-dark.svg` |
| QUESTION, CHOICE | [`questions.json`](../../content/practice/questions.json), and `content/practice/<id>/Shown.java` |

`npm run check:lessons` checks these rules, and compiles and runs the code, before anything is merged.

## How data moves

### Overview

```mermaid
flowchart TD
    author(["Author"])
    learner(["Learner"])
    content[/"content/"/]
    site["Finished site"]
    app["React app<br/>in the browser"]
    store[("localStorage")]
    api["api"]
    runner["runner"]
    sandbox["sandbox"]
    counts[("lesson-counts.properties")]

    author -->|"lessons and questions"| content
    content -->|"build"| site
    site -->|"pages, code, solutions"| app
    learner <-->|"reads, edits"| app
    app <-->|"code, done marks"| store
    app -->|"files"| api
    api -->|"files"| runner
    runner -->|"files as tar"| sandbox
    sandbox -->|"output, exit code"| runner
    runner -->|"result"| api
    api -->|"result"| app
    app -->|"lesson finished"| api
    api <-->|"totals"| counts

    classDef store fill:#fef3c7,stroke:#b45309,color:#0f172a
    class store,counts,content store
```

### The learner's code

```mermaid
flowchart TD
    keys["Keystrokes"] --> state["Files in the page's memory"]
    state -->|"after 0.4 s"| local[("localStorage")]
    state -->|"Run: JSON"| api["api: checks, keeps nothing"]
    api -->|"JSON"| runner["runner: packs a tar in memory"]
    runner -->|"standard input"| tmp["sandbox: /tmp, in memory"]
    tmp -->|"javac"| classes["Class files in /tmp"]
    classes -->|"java"| output["Output"]
    tmp --> gone(["Gone with the container"])
    classes --> gone

    classDef store fill:#fef3c7,stroke:#b45309,color:#0f172a
    class local store
```

The only place that keeps the code is the learner's own browser. The server doesn't store it, and never writes it to a log.

### The result of a run

```mermaid
flowchart TD
    out["Standard output and errors"] -->|"first 64 KB"| runner["runner: adds status and duration"]
    runner -->|"JSON"| api["api: passes it on"]
    api -->|"JSON"| page["Browser"]
    page --> failed{"Doesn't compile?"}
    failed -->|yes| lines["File and line of each error"]
    lines --> editor["Marks in the editor,<br/>links in the output"]
    failed -->|no| success{"Successful?"}
    success -->|"yes, own code"| compare["Compare with<br/>expected-output.txt"]
    compare --> pane["Output pane"]
    success -->|"no, or the solution"| pane
```

The comparison and the search for error lines happen in the browser. The server doesn't know which lesson the code belongs to.

### Finished lessons

```mermaid
flowchart TD
    done["Mark as done"] --> local[("localStorage:<br/>done, counted")]
    done --> first{"Pattern's first example,<br/>and not counted yet?"}
    first -->|no| stop(["Nothing is sent"])
    first -->|yes| api["api: adds 1 in memory"]
    api --> tmp["Writes lesson-counts.tmp"]
    tmp --> swap[("Swaps it in as<br/>lesson-counts.properties")]
    local --> home["Home page:<br/>“2 of 3 done”"]

    classDef store fill:#fef3c7,stroke:#b45309,color:#0f172a
    class local,swap store
```

The home page counts all three examples of a pattern, from the browser's own data. The totals on the server count only a pattern's first example. Swapping in a finished file means that a crash never leaves half a file behind.

### A lesson, from its files to the screen

```mermaid
flowchart LR
    mdx[/"lesson.mdx"/] -->|"MDX"| component["React component"]
    java[/"*.java, expected-output.txt"/] -->|"as text"| strings["Text in the script"]
    json[/"diagram.json"/] -->|"npm run draw:diagrams"| svg[/"diagram.svg, diagram-dark.svg"/]
    component --> bundle["lesson-strategy-….js<br/>one download per pattern"]
    strings --> bundle
    svg --> asset["Picture"]
    bundle -->|"when the lesson opens"| page["Lesson page"]
    asset --> page
```

## Privacy

| Data | What happens to it |
|---|---|
| IP address | nginx uses it in memory to limit requests. This project's log keeps only a shortened one, such as `203.0.113.0` |
| Submitted code | Never stored or logged on the server |
| Who finished a lesson | Never sent. Only the lesson's name is |
| Cookies, accounts, trackers | There are none |

The server's own nginx in front of this project keeps its own logs, with the settings of that server.

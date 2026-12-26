# 7. Classes

[Overview](README.md) · Previous: [Data](06-data.md)

The diagrams show the classes that matter for understanding the project, with their most important members. Starting points, simple settings and exceptions are only listed where they help. In every diagram:

| Line | Meaning |
|---|---|
| Solid, empty triangle | extends |
| Solid, open arrow | has a field of this type |
| Dashed, open arrow | uses, creates or throws it |

In front of a name, `+` means public, `-` private, and `~` visible only inside its own package.

## api

[`server/api/src/main/java/dev/ldp/api`](../../server/api/src/main/java/dev/ldp/api)

```mermaid
classDiagram
    direction TB

    class RunController {
        ~run(RunRequest) RunResponse
    }
    class RunQueue {
        -Semaphore admission
        -Semaphore slots
        -long maxWaitMs
        ~run(Supplier~T~ task) T
        ~admitted() int
    }
    class RunnerClient {
        -RestClient http
        ~run(RunRequest) RunResponse
        ~isHealthy() boolean
    }
    class RunRequest {
        <<record>>
        +List~SourceFile~ files
        ~validate() void
    }
    class SourceFile {
        <<record>>
        +String name
        +String content
    }
    class RunResponse {
        <<record>>
        +Status status
        +String stdout
        +String stderr
        +Integer exitCode
        +long durationMs
        +boolean truncated
    }
    class HealthController {
        ~health() Health
    }
    class LessonController {
        -Set~String~ SLUGS
        ~done(String slug) ResponseEntity
        ~totals() Totals
    }
    class LessonCounts {
        -Path file
        -Map~String, Long~ counts
        ~add(String slug) void
        ~all() Map~String, Long~
    }
    class ApiErrors {
        ~invalid(e) ProblemDetail
        ~tooLarge(e) ProblemDetail
        ~unavailable(e) ProblemDetail
    }

    RunController --> RunQueue
    RunController --> RunnerClient
    RunController ..> RunRequest : validates
    RunRequest --> SourceFile
    RunnerClient ..> RunResponse : returns
    HealthController --> RunnerClient
    LessonController --> LessonCounts
```

| Class | Job |
|---|---|
| `RunController` | Checks the submission, then sends it through the queue |
| `RunRequest` | Knows the input rules |
| `RunQueue` | Lets two runs through and ten wait. It knows nothing about code or HTTP |
| `RunnerClient` | The only class that talks to the runner |
| `LessonCounts` | Keeps the totals in memory and in one file |
| `ApiErrors` | Turns exceptions into HTTP answers |

### Errors

```mermaid
classDiagram
    direction LR
    RuntimeException <|-- InvalidSubmissionException
    RuntimeException <|-- SubmissionTooLargeException
    RuntimeException <|-- RunnerUnavailableException
    RunRequest ..> InvalidSubmissionException : throws
    RunRequest ..> SubmissionTooLargeException : throws
    RunQueue ..> RunnerUnavailableException : throws
    RunnerClient ..> RunnerUnavailableException : throws

    class InvalidSubmissionException {
        becomes 400
    }
    class SubmissionTooLargeException {
        becomes 413
    }
    class RunnerUnavailableException {
        becomes 503
    }
```

## runner

[`server/runner/src/main/java/dev/ldp/runner`](../../server/runner/src/main/java/dev/ldp/runner)

### One run

```mermaid
classDiagram
    direction TB

    class RunController {
        ~run(RunRequest) RunResult
        ~sandboxFailed(SandboxException) ProblemDetail
    }
    class SandboxRunner {
        -Semaphore slots
        -ExecutorService io
        ~run(List~SourceFile~) RunResult
        -runInContainer(List~SourceFile~) RunResult
        -toResult(...) RunResult
        -stop(Process, String containerName) void
    }
    class SandboxCommand {
        <<utility>>
        ~run(SandboxProperties, String containerName) List~String~
    }
    class TarArchive {
        <<utility>>
        ~of(List~SourceFile~) byte[]
    }
    class OutputCollector {
        -int remaining
        -boolean truncated
        ~collect(InputStream) String
        ~truncated() boolean
    }
    class Docker {
        <<utility>>
        ~run(List~String~ command) String
    }
    class SourceFile {
        <<record>>
        +String name
        +String content
    }
    class RunResult {
        <<record>>
        +RunStatus status
        +String stdout
        +String stderr
        +Integer exitCode
        +long durationMs
        +boolean truncated
    }
    class RunStatus {
        <<enumeration>>
        SUCCESS
        COMPILE_ERROR
        RUNTIME_ERROR
        TIMEOUT
        MEMORY_LIMIT
    }
    class SandboxProperties {
        <<record>>
        +String image
        +String runtime
        +boolean requireGvisor
        +int maxConcurrent
        +Duration timeout
        +String memory
        +DataSize maxOutput
    }

    RunController --> SandboxRunner
    SandboxRunner --> SandboxProperties
    SandboxRunner ..> SandboxCommand : command to start
    SandboxRunner ..> TarArchive : packs files
    SandboxRunner ..> OutputCollector : reads output
    SandboxRunner ..> Docker : removes container
    SandboxRunner ..> RunResult : creates
    RunResult --> RunStatus
    TarArchive ..> SourceFile
    SandboxCommand ..> SandboxProperties
```

### Start and health

```mermaid
classDiagram
    direction LR

    class RuntimeCheck {
        ~verify() void
    }
    class SandboxCleaner {
        ~removeLeftovers() void
    }
    class HealthController {
        ~health() Map
    }
    class SandboxProperties {
        <<record>>
        +String image
        +String runtime
        +boolean requireGvisor
    }
    class Docker {
        <<utility>>
        ~run(List~String~ command) String
    }

    RuntimeCheck --> SandboxProperties
    HealthController --> SandboxProperties
    RuntimeCheck ..> Docker : installed runtimes
    HealthController ..> Docker : sandbox image there?
    SandboxCleaner ..> Docker : removes leftovers
```

| Class | Job | When |
|---|---|---|
| `RuntimeCheck` | Stops the runner if gVisor is required but missing | At the start |
| `SandboxCleaner` | Removes containers left from before | Once it's ready |
| `HealthController` | Tells whether Docker answers and has the sandbox image | When the api asks |
| `SandboxRunner` | Starts, feeds, times and removes one container | Every run |
| `SandboxCommand` | Holds all sandbox rules in one place | Every run |
| `OutputCollector` | Reads both streams, and keeps 64 KB in total | Every run |
| `SourceFile` | Checks the file name again, because it becomes a path in the sandbox | Every run |

`SandboxBusyException` extends `SandboxException`. Both become a `503`.

The api and the runner each have their own `SourceFile`, status and result. They're separate programs that share only the JSON format, so either one can be released or tested alone.

## web

[`web/src`](../../web/src)

The web app is written with functions and types, not classes. The only classes are `LessonLoader` and `RunError`.

### Types

```mermaid
classDiagram
    direction LR

    class Pattern {
        <<type>>
        slug: string
        title: string
        category: Category
        summary: string
    }
    class Example {
        <<type>>
        id: string
        title: string
    }
    class Lesson {
        <<type>>
        id: string
        slug: string
        version: number
        Explanation: MDXContent
        diagramUrl: string, optional
        darkDiagramUrl: string, optional
        expectedOutput: string
        starter: SourceFile[]
        solution: SourceFile[]
    }
    class SourceFile {
        <<type>>
        name: string
        content: string
    }
    class Progress {
        <<type>>
        files: SourceFile[] or null
        done: boolean
        counted: boolean, optional
        version: number
        updatedAt: string
    }
    class PatternProgress {
        <<type>>
        done: number
        started: number
        total: number
    }
    class NextLesson {
        <<type>>
        reason: start, continue or next
        pattern: Pattern
        id: string
        number: number
    }
    class RunState {
        <<union>>
        idle
        running
        finished
        failed
    }
    class RunResult {
        <<type>>
        status: RunStatus
        stdout: string
        stderr: string
        exitCode: number or null
        durationMs: number
        truncated: boolean
    }
    class Question {
        <<type>>
        id: string
        change: string
        answer: string
        choices: Choice[]
        code: string
    }
    class Choice {
        <<type>>
        pattern: string
        why: string
        alsoFits: boolean, optional
    }

    Lesson --> SourceFile
    Progress --> SourceFile
    RunState --> RunResult
    RunState --> SourceFile
    NextLesson --> Pattern
    Question --> Choice
    Pattern .. Example : same slug
    Example .. Lesson : same id
    Example .. Progress : same id
    Progress .. PatternProgress : counted per pattern
```

A dotted line without an arrow means that two types belong together through a shared name, not through a field.

### Pages and their parts

```mermaid
flowchart TD
    App --> LessonLoader["LessonLoader<br/>loads pages before they're shown"]
    App --> CatalogPage & LessonPage & PracticePage & DiagramGuidePage

    CatalogPage --> Hero & PatternLibrary & Questions
    Hero --> HeroDemo
    PatternLibrary --> PatternCard
    CatalogPage --> progress["nextLesson, progressOf"]
    progress --> progressStore

    LessonPage --> LessonView
    LessonView --> Explanation & CodePane & LessonActions & OutputPane
    LessonView --> useWorkspace & useRun
    CodePane --> CodeEditor & CodeComparison
    useWorkspace --> progressStore["progressStore<br/>reads and writes localStorage"]
    useWorkspace --> countLesson["countLesson<br/>POST /api/lessons/…/done"]
    useRun --> runApi["runApi<br/>POST /api/runs"]
    HeroDemo --> useRun

    PracticePage --> Answer
    PracticePage --> questions["questions<br/>from questions.json"]

    classDef hook fill:#dbeafe,stroke:#1d4ed8,color:#0f172a
    classDef outside fill:#fef3c7,stroke:#b45309,color:#0f172a
    class useWorkspace,useRun,progress,LessonLoader hook
    class progressStore,countLesson,runApi outside
```

**Blue** parts hold logic without showing anything. **Yellow** ones are the only ones that reach storage or the network. To keep it readable, small parts such as buttons and notices are left out.

| Folder | Holds |
|---|---|
| `pages/` | One component per address |
| `features/landing/` | Parts of the home page |
| `features/lesson/` | The lesson page: editor, output, explanation, comparison |
| `features/practice/` | The practice questions |
| `features/progress/` | Saved progress, and what to do next |
| `lib/` | Calls to the api, and small helpers |
| `components/` | Parts that several pages share |

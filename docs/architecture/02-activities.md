# 2. Activities

[Overview](README.md) · Previous: [Services](01-services.md) · Next: [Sequences](03-sequences.md)

A filled circle is the start, a double circle is an end, and a diamond is a decision.

## A learner works through a lesson

```mermaid
flowchart TD
    start((" ")) --> open["Open a lesson"]
    open --> saved{"Saved code in<br/>this browser?"}
    saved -->|no| starter["Show the starter code"]
    saved -->|yes| own["Show the learner's code"]
    own --> outdated{"Lesson changed<br/>since then?"}
    outdated -->|yes| notice["Offer to reset or keep the code"]
    outdated -->|no| read
    notice --> read
    starter --> read["Read the problem, idea and task"]
    read --> edit["Edit the code<br/>(saved after 0.4 s)"]
    edit --> run["Run it"]
    run --> compiles{"Outcome?"}
    compiles -->|"doesn't compile"| mark["Mark the lines in the editor"]
    mark --> edit
    compiles -->|"error, timeout<br/>or out of memory"| explain["Explain what to look for"]
    explain --> edit
    compiles -->|"success"| compare["Compare the output<br/>with the solution's"]
    compare --> happy{"Happy with it?"}
    happy -->|"not yet"| help["Open a hint, the solution<br/>or the comparison"]
    help --> edit
    happy -->|yes| done["Mark as done"]
    done --> next["Offer the next pattern<br/>and another example"]
    next --> stop(((" ")))

    classDef terminal fill:#0f172a,stroke:#0f172a,color:#0f172a
    classDef finish fill:#0f172a,stroke:#94a3b8,stroke-width:2px,color:#0f172a
    class start terminal
    class stop finish
```

The learner decides when a lesson is done. Matching output is never called "correct", because it doesn't prove that the pattern was used.

## A run passes through the services

Each service can stop a run. The learner's code only starts at the very end.

```mermaid
flowchart TD
    start((" ")) --> size

    subgraph nginx["web (nginx)"]
        size{"512 KB<br/>at most?"}
        rate{"Under the limit<br/>per visitor?"}
    end
    subgraph api["api"]
        valid{"File names, number<br/>and size allowed?"}
        room{"Fewer than 12 runs<br/>active or waiting?"}
        slot{"A slot free<br/>within 15 s?"}
    end
    subgraph runner["runner"]
        free{"A sandbox slot free?"}
        launch["Start a container<br/>and send the files as tar"]
        time{"Finished<br/>within 10 s?"}
        kill["Remove the container"]
        result["Turn exit code and<br/>output into a result"]
    end
    subgraph sandbox["sandbox"]
        compile{"Compiles?"}
        execute["Run Main"]
    end

    size -->|yes| rate -->|yes| valid -->|yes| room -->|yes| slot -->|yes| free -->|yes| launch
    launch --> compile
    compile -->|yes| execute --> time
    compile -->|no| time
    time -->|no| kill --> result
    time -->|yes| result
    result --> ok(["200 with the result"])

    size -->|no| e413(["413"])
    rate -->|no| e429(["429"])
    valid -->|"no: too much code"| e413
    valid -->|"no: anything else"| e400(["400"])
    room -->|no| e503(["503"])
    slot -->|no| e503
    free -->|no| e503

    classDef terminal fill:#0f172a,stroke:#0f172a,color:#0f172a
    classDef good fill:#dcfce7,stroke:#15803d,color:#0f172a
    classDef bad fill:#fee2e2,stroke:#b91c1c,color:#0f172a
    class start terminal
    class ok good
    class e429,e413,e400,e503 bad
```

- A run that doesn't compile, crashes or takes too long is still a `200`. The service did its job, and the result says what went wrong. See [the states of a run](04-states.md#the-result-of-a-run).
- The 10 seconds cover starting the container, compiling and running.
- The api and the runner both allow two runs at once. The runner checks again, so it stays safe even if the api has a mistake.

## A learner practices choosing patterns

```mermaid
flowchart TD
    start((" ")) --> show["Show code, and what's<br/>about to change"]
    show --> choose["Choose one of four answers"]
    choose --> fits{"Which one?"}
    fits -->|"best answer"| yes["“… fits best”"]
    fits -->|"marked alsoFits"| also["“… works too”"]
    fits -->|"another"| better["“… fits better here”"]
    yes --> why["Explain all four choices"]
    also --> why
    better --> why
    why --> last{"Last question?"}
    last -->|no| show
    last -->|yes| stop(((" ")))

    classDef terminal fill:#0f172a,stroke:#0f172a,color:#0f172a
    classDef finish fill:#0f172a,stroke:#94a3b8,stroke-width:2px,color:#0f172a
    class start terminal
    class stop finish
```

Answers are kept only while the page is open. Nothing is saved, sent or scored.

## A change becomes a release

```mermaid
flowchart TD
    start((" ")) --> branch["Work on a feature branch"]
    branch --> pr["Pull request into dev"]
    pr --> ci1{"All six CI<br/>jobs pass?"}
    ci1 -->|no| branch
    ci1 -->|yes| dev["Merge into dev"]
    dev --> manual{"Owner's check<br/>by hand is fine?"}
    manual -->|no| branch
    manual -->|yes| main["Owner merges dev into main"]
    main --> ci2{"CI passes on main?"}
    ci2 -->|no| branch
    ci2 -->|yes| on{"DEPLOY_ENABLED<br/>is true?"}
    on -->|no| idle(((" ")))
    on -->|yes| images["Build four images and<br/>push them to the registry"]
    images --> approve{"Owner approves?"}
    approve -->|no| idle
    approve -->|yes| ssh["deploy.sh runs on the server"]
    ssh --> healthy{"New version healthy?"}
    healthy -->|yes| live(["Released"])
    healthy -->|no| back(["Previous version runs again,<br/>and the job fails"])

    classDef terminal fill:#0f172a,stroke:#0f172a,color:#0f172a
    classDef good fill:#dcfce7,stroke:#15803d,color:#0f172a
    classDef bad fill:#fee2e2,stroke:#b91c1c,color:#0f172a
    classDef finish fill:#0f172a,stroke:#94a3b8,stroke-width:2px,color:#0f172a
    class start terminal
    class idle finish
    class live good
    class back bad
```

The first release has no earlier version to return to. If it isn't healthy, the script says so and stops.

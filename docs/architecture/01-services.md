# 1. Services

[Overview](README.md) · Next: [Activities](02-activities.md)

## Production

```mermaid
flowchart TB
    learner(["Learner's browser"])

    subgraph vps["Server (VPS)"]
        hostnginx["Server's own nginx<br/>HTTPS for all its sites"]

        subgraph compose["Docker Compose: learn-design-patterns"]
            web["<b>web</b><br/>nginx: static site, limits, proxy"]
            api["<b>api</b><br/>Spring Boot: checks and queues runs"]
            runner["<b>runner</b><br/>Spring Boot: starts sandboxes"]
            counts[("lesson-counts<br/>Docker volume")]
        end

        docker["Docker"]
        sandbox["<b>sandbox</b><br/>one new container per run"]
    end

    learner -->|"HTTPS"| hostnginx
    hostnginx -->|"127.0.0.1:3200"| web
    web -->|"/api/* on port 8080"| api
    api -->|"/internal/* on port 8081"| runner
    api -->|"totals"| counts
    runner -->|"Docker socket"| docker
    docker -->|"starts and removes"| sandbox

    classDef public fill:#dbeafe,stroke:#1d4ed8,color:#0f172a
    classDef private fill:#ede9fe,stroke:#6d28d9,color:#0f172a
    classDef untrusted fill:#fee2e2,stroke:#b91c1c,color:#0f172a
    classDef store fill:#fef3c7,stroke:#b45309,color:#0f172a
    class hostnginx,web,api public
    class runner,docker private
    class sandbox untrusted
    class counts store
```

**Blue** handles requests from the internet. **Purple** can't be reached from outside. **Red** runs code we don't trust. **Yellow** is stored data.

## What each service does

| Service | Job | Must not | Code |
|---|---|---|---|
| **web** | Serves the site, passes `/api` on, limits requests per visitor and their size | Expose the runner | [`deploy/nginx/`](../../deploy/nginx), [`web/`](../../web), [`content/`](../../content) |
| **api** | Checks submissions, limits and queues runs, counts finished lessons | Run learner code, or touch the Docker socket | [`server/api/`](../../server/api) |
| **runner** | Starts one container per run, stops it in time, and turns the outcome into a result | Be reachable from the internet, or build Docker options from request data | [`server/runner/`](../../server/runner) |
| **sandbox** | Compiles and runs one submission, then disappears | Have a network, secrets, or folders of the server | [`sandbox/`](../../sandbox) |

The sandbox isn't a service that keeps running. Compose lists it only so that its image is built and downloaded with the others.

## Public addresses

| Address | Goes to | Purpose |
|---|---|---|
| `/`, `/patterns/…`, `/practice/…`, `/diagrams` | web | The same `index.html`. The React app shows the right page |
| `/assets/…` | web | Scripts, styles and lessons. Cached forever, because the names change with the content |
| `POST /api/runs` | api, then runner | Compiles and runs code |
| `POST /api/lessons/{slug}/done` | api | Adds one to a lesson's total |
| `GET /api/lessons/done` | api | Shows the totals |
| `GET /api/health` | api, then runner | Tells whether learners can run code |

The runner's own addresses, `POST /internal/runs` and `GET /internal/health`, are only reachable from the api.

## Development

The same api and runner, but Vite takes the place of nginx.

```mermaid
flowchart LR
    dev(["Developer's browser"])

    subgraph machine["Developer's computer"]
        subgraph compose["Docker Compose: learn-design-patterns-dev"]
            vite["<b>web</b><br/>Vite with live reload"]
            api["<b>api</b><br/>restarts on change"]
            runner["<b>runner</b><br/>restarts on change"]
        end
        sources[/"web/, content/, server/*/src"/]
        sandbox["<b>sandbox</b><br/>one container per run"]
    end

    dev -->|"127.0.0.1:5173"| vite
    dev -.->|"127.0.0.1:8080, for testing"| api
    vite -->|"/api/*"| api
    api --> runner
    runner -->|"Docker socket"| sandbox
    sources -.->|"mounted"| compose
```

| | Development | Production |
|---|---|---|
| Site | Vite, live reload | Finished build in nginx |
| Limit of runs per visitor | None | 10 per minute, plus a burst of 5 |
| Sandbox runtime | `runc` unless `SANDBOX_RUNTIME=runsc` is set | gVisor (`runsc`). The runner refuses to start without it |
| Lesson totals | In the container's temp folder, so they're lost with it | On a Docker volume |

## When a part fails

| Down | What learners notice |
|---|---|
| **sandbox image or Docker** | The site and lessons work. Run says that the server is busy |
| **runner** | The same |
| **api** | The site and lessons work. Run shows an error, and finished lessons aren't counted |
| **web** | The site can't be opened |

Reading, editing and saved progress don't need the api, so they keep working in every case but the last.

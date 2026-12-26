# Learn Design Pattern with Java

An interactive site for learning all 22 design patterns in Java. Each lesson starts with messy code. You read the explanation, edit the code, run it, and compare it with a solution, all on one page.

There are 66 lessons: every pattern has a main lesson and two extra examples. A practice page with 25 questions asks which pattern fits, and a short guide explains how to read the diagrams.

**Status:** all lessons are written. The site is not live yet.

- [Specification](docs/SPEC.md)
- [Architecture, with diagrams](docs/architecture/README.md)
- [How changes are made](CONTRIBUTING.md)
- [Writing a lesson](docs/authoring-guide.md)
- [Deployment guide](docs/deployment.md)
- [Plan](docs/tasks/plan.md) and [tasks](docs/tasks/todo.md)

## Run it locally

You need Docker. The first start takes a few minutes, because it downloads dependencies.

```bash
docker build -t ldp-sandbox:local sandbox
docker compose -f compose.yaml -f compose.dev.yaml up --build
```

Then open http://localhost:5173. Changes to `web/`, `content/` and `server/*/src` appear without a restart.

To run learner code under gVisor locally, install it, copy `.env.example` to `.env`, and set `SANDBOX_RUNTIME=runsc`.

## Run the tests

```bash
sandbox/test.sh                                   # sandbox image
cd server && ./mvnw verify                        # api and runner, needs Docker and Java 21
cd web && npm ci && npm test                      # web app
cd web && npm run check:lessons                   # every lesson, needs Java 21
cd web && npm run test:e2e                        # browser tests, needs a running production stack
```

## How it fits together

| Part | Job |
|---|---|
| `web/` | React app: catalog, lessons, editor. Progress stays in the browser |
| `content/patterns/` | One folder per pattern: the lesson with text, diagram, starter and solution, and two extra examples in `2/` and `3/` |
| `server/api/` | Public API: checks submissions and queues runs |
| `server/runner/` | Private service: starts one throwaway container per run |
| `sandbox/` | The image that compiles and runs learner code, with no network |

The [architecture pages](docs/architecture/README.md) show how these parts work together.

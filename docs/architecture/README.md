# Architecture

How the site is built, how its parts work together, and why. The diagrams are written in [Mermaid](https://mermaid.js.org/), which GitHub draws by itself.

**New here?** Read [Services](01-services.md) first, then [the run of a program](03-sequences.md#running-code). Those two cover most of the project.

| Page | Diagrams | Answers |
|---|---|---|
| [1. Services](01-services.md) | Flowchart | Which parts are there, and who talks to whom? |
| [2. Activities](02-activities.md) | Activity | What happens step by step, and where can it stop? |
| [3. Sequences](03-sequences.md) | Sequence | Who sends what to whom, and in which order? |
| [4. States](04-states.md) | State | Which states can a run, a lesson or a question be in? |
| [5. Deployment](05-deployment.md) | Structure, deployment | What runs on the server, and with which limits? |
| [6. Data](06-data.md) | Tables, data flow | What is stored, where, and how does it move? |
| [7. Classes](07-classes.md) | Class | How is the code organized? |

## The project in one minute

Learners read a lesson, change Java code in the browser, and run it. Almost everything is a static website. Only two things need a server: running code, and counting finished lessons.

Running a stranger's code is the hard part, so the design is built around it:

- The public **api** checks and queues each run, but can't start containers.
- The private **runner** can start containers, but can't be reached from the internet.
- Each run gets a new **sandbox** container with no network, and it's removed right after.

## Main decisions

| Decision | Reason | Price |
|---|---|---|
| No accounts. Progress stays in the browser | Nothing to sign up for, and no personal data to protect | Progress doesn't follow a learner to another device |
| No database | The only shared data is one small file with totals | Only one api can run at a time |
| Lessons are files, bundled when the site is built | They're reviewed and tested like code, and load quickly | Changing a lesson needs a release |
| api and runner are separate services | The Docker socket amounts to root on the server, so only a private service with one narrow job gets it | One more service to run |
| A new container for every run | No run can affect the next one | Each run waits for a container to start |
| gVisor is required in production | Learner code doesn't talk to the server's kernel directly | Runs are a little slower, and it must be installed on the server |
| The queue is in memory | Waiting lasts 15 seconds at most, so nothing is worth keeping | Waiting runs are lost if the api restarts |

The [specification](../SPEC.md) describes what the site does. The [deployment guide](../deployment.md) explains how to set up the server.

## Keeping this up to date

Change these pages in the same pull request as the code they describe. Open the changed page on GitHub before merging, because a mistake in a diagram shows an error there instead of a picture.

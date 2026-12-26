# 5. Deployment

[Overview](README.md) · Previous: [States](04-states.md) · Next: [Data](06-data.md)

What runs where in production. The site isn't live yet, so this shows the setup that the files in this repository describe. For the steps, see the [deployment guide](../deployment.md).

## What runs on the server

```mermaid
flowchart TB
    visitor(["Visitor"])

    subgraph vps["Server: Linux VPS, 2 vCPU, 8 GB memory"]
        host["nginx, installed on the server<br/>ports 80 and 443, certificates by Certbot"]

        subgraph dockerhost["Docker"]
            subgraph netweb["Network: web"]
                web["<b>web</b> container<br/>nginx-unprivileged, port 8080<br/>64 MB"]
            end
            subgraph both["Networks: web and private"]
                api["<b>api</b> container<br/>Java 21, port 8080, user app<br/>512 MB"]
            end
            subgraph netprivate["Network: private (no internet)"]
                runner["<b>runner</b> container<br/>Java 21 and Docker client, port 8081<br/>384 MB"]
            end
            subgraph gvisor["gVisor (runsc), no network"]
                s1["<b>sandbox</b> 1<br/>JDK 21, 512 MB, 1 vCPU"]
                s2["<b>sandbox</b> 2<br/>JDK 21, 512 MB, 1 vCPU"]
            end
            volume[("Volume<br/>lesson-counts")]
        end

        daemon["Docker daemon<br/>/var/run/docker.sock"]
        repo[/"/opt/learn-design-patterns<br/>checkout, deploy.sh, .deployed"/]
    end

    visitor -->|"HTTPS"| host
    host -->|"127.0.0.1:3200"| web
    web --> api
    api --> runner
    api --- volume
    runner -->|"socket"| daemon
    daemon --> s1
    daemon --> s2
    repo -.->|"docker compose up"| daemon

    classDef untrusted fill:#fee2e2,stroke:#b91c1c,color:#0f172a
    classDef store fill:#fef3c7,stroke:#b45309,color:#0f172a
    class s1,s2 untrusted
    class volume,repo store
```

Only port 3200 is open, and only on the server itself. The server's own nginx, which other sites use too, handles HTTPS in front of it.

**Memory:** at most 960 MB for the three services and 1,024 MB for two sandboxes. That's about 2 GB.

## From the repository to the server

```mermaid
flowchart LR
    subgraph repo["Repository"]
        webdir[/"web/ and content/"/]
        server[/"server/"/]
        sandboxdir[/"sandbox/"/]
    end
    subgraph actions["GitHub Actions"]
        build["docker compose build"]
    end
    subgraph registry["GitHub Container Registry"]
        iweb["web image"]
        iapi["api image"]
        irunner["runner image"]
        isandbox["sandbox image"]
    end
    vps["Server<br/>deploy.sh"]

    webdir --> build
    server --> build
    sandboxdir --> build
    build --> iweb & iapi & irunner & isandbox
    iweb & iapi & irunner & isandbox -->|"pull"| vps
    actions -->|"SSH: one commit SHA"| vps
```

Every image is tagged with the commit SHA, so the four always belong together and an earlier version can be started again. The server never builds anything.

| Image | Built from | Contains |
|---|---|---|
| **web** | [`deploy/nginx/Dockerfile`](../../deploy/nginx/Dockerfile) | nginx and the finished site with all lessons |
| **api** | [`server/Dockerfile`](../../server/Dockerfile), target `api` | Java 21 runtime and the api |
| **runner** | [`server/Dockerfile`](../../server/Dockerfile), target `runner` | Java 21 runtime, the runner and the Docker client |
| **sandbox** | [`sandbox/Dockerfile`](../../sandbox/Dockerfile) | JDK 21 and a script that compiles and runs |

## Layers around learner code

```mermaid
flowchart LR
    code["Learner's<br/>code"]
    subgraph l4["Server"]
        subgraph l3["gVisor: its own kernel"]
            subgraph l2["Container: no network, read-only, no privileges"]
                subgraph l1["Limits: 10 s, 512 MB, 1 vCPU, 128 processes, 32 MB of files"]
                    code
                end
            end
        end
    end

    classDef untrusted fill:#fee2e2,stroke:#b91c1c,color:#0f172a
    class code untrusted
```

| Rule | Docker option |
|---|---|
| No network | `--network none` |
| Nothing on the disk can change | `--read-only`, with 32 MB of memory as `/tmp` |
| No special rights | `--cap-drop ALL`, `no-new-privileges`, user 10001 |
| Limited memory, no swap | `--memory 512m --memory-swap 512m` |
| Limited processor time | `--cpus 1` |
| No endless copies of itself | `--pids-limit 128` |
| Output isn't written to the server's disk | `--log-driver none` |
| Only the image that was released | `--pull never` |

The options come only from the settings, never from a request. See [`SandboxCommand`](../../server/runner/src/main/java/dev/ldp/runner/SandboxCommand.java).

**The largest risk** is the runner's access to the Docker socket, which amounts to root on the server. That's why it's a separate service with one narrow job and no public address.

The web, api and runner containers are locked down too: a read-only filesystem, no capabilities, no new privileges, and log files of 30 MB at most.

## Limits

| Limit | Value | Enforced by |
|---|---|---|
| Runs per visitor | 10 per minute, burst of 5 | web |
| Finished lessons counted per visitor | 30 per minute, burst of 30 | web |
| Request size | 512 KB | web |
| Code size | 64 KB in 20 files at most | api |
| Runs at once | 2 | api, and again the runner |
| Waiting runs | 10, for 15 s at most | api |
| Time for one run | 10 s | runner |
| Output | 64 KB for both streams together | runner |

Each outer timeout is longer than the one inside it, so the innermost one always answers first:

```mermaid
flowchart LR
    a["Server's nginx<br/>45 s"] --> b["web<br/>40 s"] --> c["api: 15 s waiting<br/>and 20 s for the runner"] --> d["runner<br/>10 s for the sandbox"]
```

## Where the settings are

| File | For |
|---|---|
| [`compose.yaml`](../../compose.yaml) | What both environments share: networks and the Docker socket |
| [`compose.dev.yaml`](../../compose.dev.yaml) | Development: live reload and open ports |
| [`compose.prod.yaml`](../../compose.prod.yaml) | Production: images, memory, locked-down containers, health checks |
| [`nginx.conf`](../../deploy/nginx/nginx.conf) | Addresses, limits per visitor, shortened IP addresses in logs |
| [`host-site.conf`](../../deploy/nginx/host-site.conf) | The site's entry in the server's own nginx |
| [api `application.yaml`](../../server/api/src/main/resources/application.yaml) | Queue and runner timeout |
| [runner `application.yaml`](../../server/runner/src/main/resources/application.yaml) | Sandbox limits |

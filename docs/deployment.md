# Deployment guide

The site runs on a VPS at https://design-patterns.imans.dev. GitHub Actions builds the images and, after approval, asks the VPS to release one commit. The VPS never builds anything.

```
visitor -> VPS nginx (HTTPS) -> 127.0.0.1:3200 -> web -> api -> runner -> one sandbox per run
```

## Before you start

The VPS needs Docker with Compose, the gVisor runtime, nginx, Certbot and git. On 26 December 2026 all of them were already there. To check gVisor:

```bash
docker run --rm --runtime=runsc hello-world
```

The domain must point to the VPS, and port 3200 must be free.

## Set up once

### 1. Get the project

```bash
sudo install -d -o "$USER" -g "$USER" /opt/learn-design-patterns
git clone https://github.com/imansyaefulloh/learn-design-patterns-with-java.git /opt/learn-design-patterns
```

### 2. Create a deploy user

Membership of the `docker` group is as powerful as root. That's why the key in the next step may do one thing only.

```bash
sudo useradd --create-home --shell /bin/sh --groups docker deploy
sudo chown -R deploy:deploy /opt/learn-design-patterns
```

### 3. Create the deploy key

On your own computer, create a key without a passphrase, only for this purpose:

```bash
ssh-keygen -t ed25519 -N "" -C "github-deploy" -f ./deploy_key
```

On the VPS, add one line to `/home/deploy/.ssh/authorized_keys`. The folder needs mode 700 and the file 600, both owned by `deploy`. Put the contents of `deploy_key.pub` at the end:

```
restrict,command="/opt/learn-design-patterns/deploy/deploy.sh" ssh-ed25519 AAAA... github-deploy
```

`restrict` turns off terminals and forwarding. `command` means that this key always runs the deploy script, whatever is asked for. The script accepts nothing but a commit SHA from `main`.

Check it. This must answer `Expected a full 40-character commit SHA`, and not open a shell:

```bash
ssh -i ./deploy_key deploy@design-patterns.imans.dev
```

### 4. Configure GitHub

Do these in this order:

1. **Settings > Environments:** create `production`, add yourself as a required reviewer, and allow deployments only from `main`.
2. In that environment, add four secrets:

   | Secret | Value |
   |---|---|
   | `DEPLOY_SSH_KEY` | Contents of `deploy_key` |
   | `DEPLOY_HOST` | `design-patterns.imans.dev` |
   | `DEPLOY_USER` | `deploy` |
   | `DEPLOY_KNOWN_HOSTS` | Output of `ssh-keyscan -t ed25519 design-patterns.imans.dev` |

   Compare the last one with `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub` on the VPS before you trust it. Then delete the two key files from your computer.
3. **Settings > Rules:** protect `main` (done on 26 December 2026). Require a pull request, and these checks: `web`, `server`, `lessons`, `sandbox`, `compose`, `e2e`.
4. **Settings > Secrets and variables > Actions > Variables:** set `DEPLOY_ENABLED` to `true`. Until then, the deploy workflow does nothing. Setting it before step 1 would allow releases without approval.

### 5. First release

Run the **Deploy** workflow by hand with the latest commit SHA from `main`. The first upload of each image can fail with "denied", right after GitHub has created its package. Run the failed job again until all four are uploaded. On 26 December 2026 that took three attempts.

Before you approve the release, open **Packages** on your profile and check that `web`, `api`, `runner` and `sandbox` are public. If one is private, the server can't download it, and the release stops with "Could not download".

### 6. Turn on the site

```bash
sudo cp /opt/learn-design-patterns/deploy/nginx/host-site.conf /etc/nginx/sites-available/design-patterns
sudo ln -s /etc/nginx/sites-available/design-patterns /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d design-patterns.imans.dev --redirect
```

Certbot's timer renews the certificate. `sudo certbot renew --dry-run` shows whether that works.

### 7. Check it

From your computer:

```bash
deploy/test-stack.sh https://design-patterns.imans.dev
```

On the VPS, at a quiet time and with `docker stats` open in a second window:

```bash
SANDBOX_IMAGE=$(docker inspect learn-design-patterns-runner-1 --format '{{range .Config.Env}}{{println .}}{{end}}' | sed -n 's/^SANDBOX_IMAGE=//p') SANDBOX_RUNTIME=runsc /opt/learn-design-patterns/sandbox/bench.sh
/opt/learn-design-patterns/deploy/load-test.sh
```

95% of single runs should finish within 5 seconds.

## Release

Merge `dev` into `main`. When CI has passed, the Deploy workflow builds the images and waits. Approve it under **Actions**. If the new version doesn't become healthy, the VPS returns to the previous one and the workflow fails.

## Go back to an earlier version

Run the **Deploy** workflow by hand with the SHA of an earlier commit on `main`, then approve it. `/opt/learn-design-patterns/.deployed` contains the SHA that's running now.

If GitHub isn't available, run this on the VPS:

```bash
sudo -u deploy /opt/learn-design-patterns/deploy/deploy.sh <full SHA>
```

## Look at logs and health

```bash
curl -s http://127.0.0.1:3200/api/health
docker logs --tail 100 learn-design-patterns-api-1
docker logs --tail 100 learn-design-patterns-runner-1
docker logs --tail 100 learn-design-patterns-web-1
```

Logs never contain learners' code or full IP addresses from this project. Each service keeps at most 30 MB, and a release starts with empty logs. There's no limit by age.

## Data

The only data on the server is the number of completed lessons, in the volume `learn-design-patterns_lesson-counts`. Everything else can be recreated from GitHub.

## Remove the site

This deletes the lesson counts too.

```bash
cd /opt/learn-design-patterns
IMAGE_TAG=$(cat .deployed) docker compose -f compose.yaml -f compose.prod.yaml down --volumes
sudo rm /etc/nginx/sites-enabled/design-patterns && sudo systemctl reload nginx
```

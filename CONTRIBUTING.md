# How changes reach the site

```
feature branch -> dev -> main -> release
```

1. **Build it on its own branch.** Start from `dev`, with a name such as `feature/search`, `fix/run-button` or `docs/setup`.
2. **Merge it into `dev`.** Open a pull request into `dev`, and merge it when all checks pass.
3. **Check it by hand.** The owner tries the feature on `dev`.
4. **Merge `dev` into `main`.** The owner opens a pull request and merges it. The new version then goes live by itself.

`main` is protected: it accepts only pull requests with passing checks, from everyone.

For step 4, choose **Create a merge commit**. Squashing would give `main` and `dev` different histories, and later merges would show conflicts that aren't real. Keep the `dev` branch afterwards.

## Try `dev` on your computer

```bash
git switch dev && git pull
docker build -t ldp-sandbox:local sandbox
docker compose -f compose.yaml -f compose.dev.yaml up --build
```

Then open http://localhost:5173.

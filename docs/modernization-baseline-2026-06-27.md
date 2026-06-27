# Modernization Baseline - 2026-06-27

This baseline records the foundation slice state. It is evidence only; the listed failures are not fixed in this slice.

## Repository State

- Worktree: `/Users/matrixy/Dev/open-tv-modernization-foundation`
- Branch: `modernization-foundation-2026-06-27`
- Starting SHA: `8920f7cb4c7e38fdb2da3522d5eac155be3169f1`
- `git status --short`: clean before foundation edits

## Remotes

`git remote -v`:

```text
origin   https://github.com/MaTriXy/open-tv.git (fetch)
origin   https://github.com/MaTriXy/open-tv.git (push)
upstream https://github.com/Fredolx/open-tv.git (fetch)
upstream https://github.com/Fredolx/open-tv.git (push)
```

`git remote get-url --push origin`: `https://github.com/MaTriXy/open-tv.git`

`git remote get-url --push upstream`: `https://github.com/Fredolx/open-tv.git`

Note: this foundation task explicitly did not change git config. Upstream push hardening remains a later local setup gate.

## Worktrees

`git worktree list --porcelain`:

```text
worktree /Users/matrixy/Dev/open-tv
HEAD 1bfa78a181166025a6b977d783f895e819ff720f
branch refs/heads/main

worktree /Users/matrixy/Dev/open-tv-babysitter-modernize
HEAD 8920f7cb4c7e38fdb2da3522d5eac155be3169f1
branch refs/heads/modernization-workplan-2026-06-27

worktree /Users/matrixy/Dev/open-tv-modernization-foundation
HEAD 8920f7cb4c7e38fdb2da3522d5eac155be3169f1
branch refs/heads/modernization-foundation-2026-06-27
```

## Toolchain

- `node --version`: `v26.3.0`
- `corepack --version`: command missing (`zsh:1: command not found: corepack`)
- `pnpm --version`: `10.10.0`
- `rustc --version`: `rustc 1.88.0 (6b00bc388 2025-06-23)`
- `cargo --version`: `cargo 1.88.0 (873a06493 2025-05-10)`
- `rustup show active-toolchain`: `stable-aarch64-apple-darwin (default)`
- Repo Rust requirement: `src-tauri/Cargo.toml` has `rust-version = "1.91.1"`

## Package Baseline

Both JS lockfiles are present:

```text
package-lock.json
pnpm-lock.yaml
```

`pnpm install --frozen-lockfile` currently fails:

```text
ERR_PNPM_OUTDATED_LOCKFILE Cannot install with "frozen-lockfile" because pnpm-lock.yaml is not up to date with <ROOT>/package.json
```

The lockfile specifiers are stale relative to `package.json`, including Tauri package versions such as `@tauri-apps/api`, `@tauri-apps/cli`, and plugin packages.

## Test Baseline

`pnpm exec ng test --watch=false --browsers=ChromeHeadless` currently fails before running tests because dependencies are not installed:

```text
Node packages may not be installed. Try installing with 'npm install'.
Error: Could not find the '@angular-devkit/build-angular:karma' builder's node package.
```

## Rust Baseline

`cargo metadata --locked --no-deps` from `src-tauri` currently succeeds and emits:

```text
warning: please specify `--format-version` flag explicitly to avoid compatibility problems
```

The local Rust toolchain is still below the repo's `rust-version = "1.91.1"`, so full Rust build/test/clippy gates remain deferred.

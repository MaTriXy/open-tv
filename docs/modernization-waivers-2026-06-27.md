# Modernization Waivers - 2026-06-27

Waivers are temporary exceptions for known modernization gates. A waiver does not mark a failure fixed.

## Template

| ID | Gate | Blocker | Risk | Compensating Control | Owner | Expiry | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| WAIVER-YYYYMMDD-N | `<phase/gate>` | `<exact failing command or prerequisite>` | `<impact if accepted>` | `<temporary guardrail>` | `<owner placeholder>` | `<YYYY-MM-DD placeholder>` | Proposed |

## Current Waivers

| ID | Gate | Blocker | Risk | Compensating Control | Owner | Expiry | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| WAIVER-20260627-1 | Package install | `pnpm install --frozen-lockfile` fails because `pnpm-lock.yaml` is stale relative to `package.json`. | Deterministic JS install cannot be proven from the current checkout. | Do not claim JS install, build, audit, or Angular test gates are green until `pnpm-lock.yaml` is refreshed and frozen install passes. | TBD | TBD | Proposed |
| WAIVER-20260627-2 | Corepack package-manager gate | `corepack --version` is missing while `package.json` declares `pnpm@10.10.0`. | CI/local package manager bootstrapping is not reproducible through Corepack yet. | Use the recorded `pnpm --version` only for baseline evidence; require Corepack restoration or documented replacement before dependency modernization exits. | TBD | TBD | Proposed |
| WAIVER-20260627-3 | Angular tests | `pnpm exec ng test --watch=false --browsers=ChromeHeadless` fails because `@angular-devkit/build-angular:karma` is not installed. | Angular regressions cannot be evaluated until dependencies install. | Keep Angular test gate red; re-run only after frozen install succeeds. | TBD | TBD | Proposed |
| WAIVER-20260627-4 | Rust toolchain | Local `rustc`/`cargo` are `1.88.0` while repo `rust-version` is `1.91.1`. | Full Rust quality gates may be invalid on the local toolchain. | Treat `cargo metadata --locked --no-deps` success as metadata-only evidence; require Rust 1.91.1 before full Rust gates. | TBD | TBD | Proposed |

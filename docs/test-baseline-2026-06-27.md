# Test Baseline - 2026-06-27

## Frontend

- Before this CI repair workstream: 29 Angular specs, 25 failures.
- `npx -y pnpm@11.9.0 install --frozen-lockfile` passes.
- `npx -y pnpm@11.9.0 exec ng build --configuration=production` passes.
- `npx -y pnpm@11.9.0 exec ng test --watch=false --browsers=ChromeHeadless` passes with `TOTAL: 52 SUCCESS`.
- `npx -y pnpm@11.9.0 run lint` passes. This lane is currently the documented compiler-check equivalent and delegates to `pnpm typecheck`.
- `npx -y pnpm@11.9.0 run typecheck` passes.

## Rust

- `cargo +1.91.1 fmt --manifest-path src-tauri/Cargo.toml --all -- --check` passes.
- `cargo +1.91.1 clippy --manifest-path src-tauri/Cargo.toml --locked --all-targets --all-features -- -D warnings` passes.
- `cargo +1.91.1 test --manifest-path src-tauri/Cargo.toml --locked --all-targets --all-features` passes with 29 tests in `src/lib.rs` and 0 tests in `src/main.rs`.
- Regression coverage includes parser/header validation, restream loopback exposure, mpv option and media URL handling, Xtream response validation, and TLS-bypass argument construction.

## Package Manager

- pnpm 11 approved builds are configured with `onlyBuiltDependencies` for `esbuild` and `nice-napi`.
- The local verification environment is Node `v26.3.0`; `package.json` pins Node `24.18.0`, so pnpm prints an unsupported-engine warning during package commands.

## Commit Readiness

- `git diff --check` passes.
- No `.a5c/` files are staged.
- Public branch name is `test-ci-repair-2026-06-27`; push target is `origin` with an explicit ref.

## Waivers

- No active test, fmt, clippy, install, lint, or typecheck waivers.

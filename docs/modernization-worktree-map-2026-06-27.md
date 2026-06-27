# Modernization Worktree Map - 2026-06-27

All repo-facing branch names are public-clean and must be pushed only to `origin` with the explicit refspec shown below.

| Lane | Branch | Worktree Path | Owner | Allowed Write Set | Push Command |
| --- | --- | --- | --- | --- | --- |
| Foundation | `modernization-foundation-2026-06-27` | `/Users/matrixy/Dev/open-tv-modernization-foundation` | integration lead | `docs/open-tv-modernization-workplan-2026-06-27.md`, `docs/modernization-baseline-2026-06-27.md`, `docs/modernization-waivers-2026-06-27.md`, `docs/modernization-worktree-map-2026-06-27.md`, `SECURITY.md`, `.github/ISSUE_TEMPLATE/security.yml`, `.github/ISSUE_TEMPLATE/config.yml`, `.github/ISSUE_TEMPLATE/bug_report.md`, security-only edits to `src-tauri/tauri.conf.json` and `src-tauri/capabilities/default.json` | `git push origin HEAD:refs/heads/modernization-foundation-2026-06-27` |
| Integration | `modernization-integration-2026-06-27` | `/Users/matrixy/Dev/open-tv-modernization-integration` | integration lead | Merge coordination, waiver updates, final release notes, shared-file conflict resolution | `git push origin HEAD:refs/heads/modernization-integration-2026-06-27` |
| Security | `security-hardening-2026-06-27` | `/Users/matrixy/Dev/open-tv-security` | security hardening | `SECURITY.md`, `.github/ISSUE_TEMPLATE/**`, `src-tauri/tauri.conf.json`, `src-tauri/capabilities/**`, `src-tauri/src/**` security modules, targeted Angular warning UI, `docs/security-*` | `git push origin HEAD:refs/heads/security-hardening-2026-06-27` |
| Dependency | `dependency-modernization-2026-06-27` | `/Users/matrixy/Dev/open-tv-deps` | dependency modernization | `package.json`, `pnpm-lock.yaml`, package-manager docs, Node/Rust pin files, `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock`, dependency policy docs | `git push origin HEAD:refs/heads/dependency-modernization-2026-06-27` |
| Testing | `test-ci-repair-2026-06-27` | `/Users/matrixy/Dev/open-tv-tests` | test and CI repair | `src/**/*.spec.ts`, `src/testing/**`, `src-tauri/tests/**`, test helper code, test baseline docs, package scripts only with integration approval | `git push origin HEAD:refs/heads/test-ci-repair-2026-06-27` |
| Release | `release-workflow-2026-06-27` | `/Users/matrixy/Dev/open-tv-release` | release workflow | `.github/workflows/**`, `.github/dependabot.yml`, `Dockerfile`, packaging docs, release readiness docs, desktop/mobile readiness artifacts | `git push origin HEAD:refs/heads/release-workflow-2026-06-27` |
| Product Roadmap | `latest-features-roadmap-2026-06-27` | `/Users/matrixy/Dev/open-tv-features` | product roadmap | Product roadmap docs, feature gate templates, issue/milestone tracking docs only | `git push origin HEAD:refs/heads/latest-features-roadmap-2026-06-27` |

Shared files such as `package.json`, `pnpm-lock.yaml`, `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock`, `.github/workflows/**`, `Dockerfile`, and `README.md` require integration-lead arbitration before publication.

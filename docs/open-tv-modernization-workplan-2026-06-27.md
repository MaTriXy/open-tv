# Open TV Modernization Workplan - 2026-06-27

Materialized deliverable: this plan must be written to docs/open-tv-modernization-workplan-2026-06-27.md before implementation starts. It closes the 96-score review gaps by adding exact phase artifacts, mechanical upstream push prevention, Android/iOS readiness gates and waivers, phase-mapped verification, branch/worktree/push strategy, security findings, dependency/test/release/product lanes, and a 99/100 rubric.

## Progress Snapshot - 2026-06-27

Completed and pushed to the MaTriXy fork:

- Phase 0/1 foundation planning and worktree mapping: `modernization-foundation-2026-06-27` at commit `a0ab7c8`.
- Phase 3 security hardening slice: `security-hardening-2026-06-27` at commit `2ae4385`.
- Phase 2 dependency/toolchain slice: `dependency-toolchain-2026-06-27` at commit `a40f0cd`.
- Phase 4 testing and quality-gate slice: `test-ci-repair-2026-06-27` at commit `35f11c9`.

Current next work:

- Integrate completed slices into `modernization-integration-2026-06-27`, resolving shared-file conflicts across `package.json`, docs, Angular spec configuration, and Rust security/test modules.
- Re-run the full integrated gate set from a clean checkout: pnpm frozen install, Angular production build, Angular headless tests, lint/typecheck, Rust fmt/clippy/tests, audit/advisory checks, and `git diff --check`.
- Complete Phase 5 dependency/framework modernization beyond the current toolchain baseline: Angular/Tauri/Rust crate upgrades, `cargo audit`/`cargo deny`, advisory exception docs, and dependency upgrade log.
- Complete Phase 6 CI/release/mobile readiness: GitHub Actions, platform smoke, release documentation, Docker/package metadata, Android/iOS readiness commands or scoped waivers.
- Complete Phase 7 latest-features roadmap only after foundation gates are integrated green or explicitly waived.

Known open risks:

- Local verification has used newer Node versions than the pinned Node `24.18.0`; CI/integration should run on the pinned version.
- Upstream push safety is enforced by explicit origin refspecs in completed slices, but the full mechanical git-config/hook hardening still belongs in the integration lane.
- `lint` in the test/CI slice is currently a documented compiler/typecheck equivalent, not a standalone ESLint configuration.

## Baseline Findings To Carry Forward

- Fork: origin is https://github.com/MaTriXy/open-tv.git.
- Upstream: upstream is https://github.com/Fredolx/open-tv.git and must remain fetch-only for this fork workflow.
- Current planning worktree: /Users/matrixy/Dev/open-tv-babysitter-modernize on modernization-workplan-2026-06-27.
- Public security issue Fredolx/open-tv#424 covers mpv argument injection, restream binding to 0.0.0.0, CRLF/comma HTTP header injection, silent TLS bypass, disabled CSP, and missing disclosure process.
- Adjacent security findings identified before the foundation slice: src-tauri/tauri.conf.json had csp: null, src-tauri/capabilities/default.json granted shell:default, settings.mpv_params is free-form, header values flow through M3U/import/utils/mpv/restream without one sanitizer, and ignore_ssl reaches mpv/reqwest/ffmpeg with weak UX.
- Foundation findings: both package-lock.json and pnpm-lock.yaml exist, frozen pnpm install previously failed, npm audit found high/critical vulnerabilities, Angular specs had provider failures, and local Rust was behind rust-version = 1.91.1.

## Mechanical Fork Safety And Push Policy

Policy: no lane may run git push upstream, no lane may push without an explicit remote, and no lane may force-push main. All publication commands must use git push origin HEAD:refs/heads/<branch>.

Required pre-implementation commands for the lane owner to run in that lane worktree:

- git remote get-url --push origin
- git remote get-url --push upstream
- git remote set-url --push upstream DISABLED_UPSTREAM_PUSH
- git config remote.pushDefault origin
- git config push.default nothing
- test "$(git remote get-url --push upstream)" = DISABLED_UPSTREAM_PUSH
- ! git push --dry-run upstream HEAD
- git push --dry-run origin HEAD:refs/heads/modernization-integration-2026-06-27

Required local generated artifact: .git/hooks/pre-push must reject pushes when the remote name or URL contains upstream or Fredolx/open-tv. This hook is local safety evidence, not a committed file. Permanent committed evidence goes in docs/modernization-baseline-2026-06-27.md.

Note for this planning run: the plan requires the future implementation lane to apply the git-config hardening. The current planning agent does not mutate git config.

## Branch, Worktree, And Merge Strategy

- Integration branch: modernization-integration-2026-06-27 in /Users/matrixy/Dev/open-tv-modernization-integration.
- Security branch: security-hardening-2026-06-27 in /Users/matrixy/Dev/open-tv-security.
- Dependency branch: dependency-modernization-2026-06-27 in /Users/matrixy/Dev/open-tv-deps.
- Testing branch: test-ci-repair-2026-06-27 in /Users/matrixy/Dev/open-tv-tests.
- Release branch: release-workflow-2026-06-27 in /Users/matrixy/Dev/open-tv-release.
- Product roadmap branch: latest-features-roadmap-2026-06-27 in /Users/matrixy/Dev/open-tv-features.

Implementation kickoff commands:

- git fetch origin --prune
- git fetch upstream --prune
- git worktree add /Users/matrixy/Dev/open-tv-modernization-integration -b modernization-integration-2026-06-27 origin/main
- git worktree add /Users/matrixy/Dev/open-tv-security -b security-hardening-2026-06-27 origin/main
- git worktree add /Users/matrixy/Dev/open-tv-deps -b dependency-modernization-2026-06-27 origin/main
- git worktree add /Users/matrixy/Dev/open-tv-tests -b test-ci-repair-2026-06-27 origin/main
- git worktree add /Users/matrixy/Dev/open-tv-release -b release-workflow-2026-06-27 origin/main
- git worktree add /Users/matrixy/Dev/open-tv-features -b latest-features-roadmap-2026-06-27 origin/main

Each lane pushes only its branch with git push origin HEAD:refs/heads/<lane-branch>. The integration lead merges lane branches into modernization-integration-2026-06-27, resolves shared-file conflicts, and pushes only with git push origin HEAD:refs/heads/modernization-integration-2026-06-27.

## Phase 0 - Fork Safety And Baseline Freeze

Owner: integration lead.

Entry gates:
- git status --short --branch
- git remote -v
- git branch -vv
- git worktree list --porcelain

Actions:
- Materialize this plan at docs/open-tv-modernization-workplan-2026-06-27.md.
- Disable upstream push URL and prove upstream push is impossible before code implementation.
- Record current branch, SHA, dirty files, toolchain versions, known install/test/audit failures, and remote safety state.

Expected artifacts:
- docs/open-tv-modernization-workplan-2026-06-27.md: this plan.
- docs/modernization-baseline-2026-06-27.md: command outputs, current SHA, dirty file policy, known failures, remote/push safety evidence.
- docs/modernization-waivers-2026-06-27.md: empty at start except template rows for future waivers.
- .git/hooks/pre-push: local generated hook that blocks upstream/Fredolx pushes.

Exit gates:
- test -s docs/open-tv-modernization-workplan-2026-06-27.md
- test "$(git remote get-url --push upstream)" = DISABLED_UPSTREAM_PUSH
- ! git push --dry-run upstream HEAD
- git push --dry-run origin HEAD:refs/heads/modernization-integration-2026-06-27

99/100 gate: implementation cannot start unless the deliverable exists, upstream push is mechanically blocked, baseline evidence exists, and all dirty files are accounted for.

## Phase 1 - Worktree And Ownership Topology

Owner: integration lead.

Entry gates:
- Phase 0 exit gates are green.
- git fetch origin --prune
- git fetch upstream --prune

Actions:
- Create one worktree and one branch per lane from origin/main.
- Document non-overlapping ownership and shared-file arbitration.

Expected artifacts:
- /Users/matrixy/Dev/open-tv-modernization-integration: integration worktree.
- /Users/matrixy/Dev/open-tv-security: security worktree.
- /Users/matrixy/Dev/open-tv-deps: dependency worktree.
- /Users/matrixy/Dev/open-tv-tests: test worktree.
- /Users/matrixy/Dev/open-tv-release: release worktree.
- /Users/matrixy/Dev/open-tv-features: product roadmap worktree.
- docs/modernization-worktree-map-2026-06-27.md: branch names, worktree paths, owners, allowed paths, and push command for each lane.

Exit gates:
- git worktree list --porcelain
- git branch --list '*2026-06-27'
- test -s docs/modernization-worktree-map-2026-06-27.md

99/100 gate: every lane has isolated ownership; shared files such as package.json, pnpm-lock.yaml, src-tauri/Cargo.toml, .github/workflows/**, Dockerfile, and README.md require integration-lead arbitration.

## Phase 2 - Toolchain And Package Manager Foundation

Owner: dependency modernization lane.

Entry gates:
- Phase 1 exit gates are green.
- node --version, corepack --version, rustup show active-toolchain, and cargo --version are recorded.

Actions:
- Make pnpm authoritative because package.json already declares pnpm.
- Remove npm lockfile split-brain.
- Pin supported Node LTS and Rust 1.91.1 or intentionally update Rust with evidence.
- Replace npm/ng direct workflow, Docker, docs, and Tauri commands with Corepack/pnpm equivalents.

Expected artifacts:
- rust-toolchain.toml: pinned Rust channel, rustfmt, and clippy.
- .node-version or .nvmrc: selected supported Node LTS.
- package.json: packageManager, CI scripts, audit scripts, and pnpm-only commands.
- pnpm-lock.yaml: refreshed authoritative lockfile.
- package-lock.json: deleted.
- src-tauri/Cargo.toml and src-tauri/Cargo.lock: metadata/toolchain-compatible updates only.
- src-tauri/tauri.conf.json: pnpm-compatible before/build commands where needed.
- Dockerfile and .github/workflows/ci.yml: Corepack/pnpm and pinned toolchains.

Exit gates:
- test -f pnpm-lock.yaml && test ! -f package-lock.json
- corepack enable
- corepack pnpm --version
- pnpm install --frozen-lockfile
- cd src-tauri && cargo metadata --locked --no-deps
- pnpm exec tauri info

99/100 gate: one package manager, one JS lockfile, pinned Node/Rust/pnpm, deterministic clean checkout install, and bisectable commits separate from security and feature work.

## Phase 3 - Security Remediation First

Owner: security hardening lane with test lane support.

Entry gates:
- Phase 2 install and cargo metadata gates are green.
- Security tests or repro notes are created before fixing behavior.

Actions:
- Adapt or reimplement upstream PR fixes for CSP, restream binding, header sanitization, mpv argument handling, and Xtream response handling.
- Replace free-form mpv argument assembly with testable safe builders. Provider-controlled media URLs must not be parsed as options. mpv_params must become typed settings or a strict allowlist that blocks script execution, external config/profile loading, unsafe IPC, command hooks, arbitrary file loading, and policy bypass flags.
- Centralize HTTP header validation for M3U, .otv import/export, custom channel edit/import, source user-agent/referrer/origin fields, download clients, mpv --http-header-fields, and restream ffmpeg -headers.
- Default restream binding to 127.0.0.1; require explicit LAN/WAN sharing mode, port validation, visible warning, per-session random token or equivalent access control, and no WAN lookup unless requested.
- Replace csp: null with explicit production CSP compatible with Tauri IPC and Angular assets.
- Replace shell:default with least-privilege shell/open permissions or a validated Rust command path.
- Re-scope ignore_ssl as invalid certificate bypass: default off, explicit per source/channel, visible warning, redacted logs, and not silently preserved through untrusted imports.
- Validate Xtream status, content type, and response body class before JSON parsing; redact credentials in diagnostics.
- Add security disclosure docs and issue templates so private playlists and credentials do not enter public issues.

Expected artifacts:
- SECURITY.md: disclosure process and safe reporting instructions.
- .github/ISSUE_TEMPLATE/security.yml and .github/ISSUE_TEMPLATE/config.yml: public issue guardrails.
- src-tauri/src/security_headers.rs: shared header sanitizer module.
- src-tauri/src/mpv.rs: safe argument builder and typed/allowlisted player options.
- src-tauri/src/restream.rs: localhost default, explicit sharing, token/access-control behavior.
- src-tauri/src/xtream.rs: response validation and redacted errors.
- src-tauri/src/m3u.rs, src-tauri/src/utils.rs, src-tauri/src/settings.rs, and relevant import/custom-channel paths: sanitizer integration.
- src-tauri/tauri.conf.json: non-null CSP.
- src-tauri/capabilities/default.json: least-privilege permissions, no shell:default.
- src-tauri/tests/security_regression.rs: #424 and adjacent Rust regression coverage.
- src/app/settings/**, src/app/edit-channel-modal/**, src/app/import-modal/**, and src/app/restream-modal/**: TLS/share/header warning UI where behavior changes.
- docs/security-migration-notes-2026-06-27.md: changed behavior and compatibility notes.

Exit gates:
- rg -n 'csp.: null|shell:default|0, 0, 0, 0|mpv_params|danger_accept_invalid_certs|tls_verify|--http-header-fields' src-tauri src package.json .github
- test -s SECURITY.md
- cd src-tauri && cargo test --locked --all-targets --all-features security
- pnpm exec ng test --watch=false --browsers=ChromeHeadless --include='src/app/**/*security*.spec.ts' when Angular security specs exist.

99/100 gate: every public #424 class and adjacent bypass has either automated coverage or a documented manual proof in docs/security-migration-notes-2026-06-27.md; no feature work begins before this gate.

## Phase 4 - Testing And Quality Gates

Owner: test-ci-repair lane.

Entry gates:
- Phase 2 install is green.
- Phase 3 security test requirements are known.

Actions:
- Build shared Angular test helpers instead of masking errors with blanket schemas.
- Fix provider failures for ToastConfig, NgbActiveModal, NgbModal, routing, forms, animations, and Tauri IPC/plugin mocks.
- Add meaningful behavior tests for setup, home source loading, settings, source tiles, channel tile actions, restream modal, import/edit channel flows, validators, services, pipes, and utilities.
- Add Rust tests for M3U, Xtream, headers, import/custom channel validation, download client construction, settings/player options, mpv args, restream binding/share/network info, and TLS bypass scoping.
- Add deterministic scripts for local and CI gates.

Expected artifacts:
- src/testing/test-bed.ts: shared Angular TestBed setup.
- src/testing/tauri-mocks.ts: Tauri IPC/plugin mocks.
- src/app/**/*.spec.ts: repaired and expanded Angular behavior specs.
- src-tauri/tests/security_regression.rs: security behavior tests.
- src-tauri/tests/parser_regression.rs: M3U/Xtream/import parser tests.
- src-tauri/tests/restream_regression.rs: binding/share/access tests.
- package.json: test:ci, build:web, lint, typecheck, audit:prod, and Rust gate scripts or documented equivalents.
- docs/test-baseline-2026-06-27.md: before/after spec counts and known skipped tests with owners/expiry.

Exit gates:
- pnpm exec ng build --configuration=production
- pnpm exec ng test --watch=false --browsers=ChromeHeadless
- pnpm exec ng lint
- cd src-tauri && cargo fmt --all -- --check
- cd src-tauri && cargo clippy --locked --all-targets --all-features -- -D warnings
- cd src-tauri && cargo test --locked --all-targets --all-features

99/100 gate: all prior Angular specs pass headlessly, new tests assert behavior not just creation, Rust tests cover security-sensitive code, and every local gate is mirrored in CI.

## Phase 5 - Dependency And Framework Modernization

Owner: dependency modernization lane.

Entry gates:
- Phase 4 tests are green on the pre-upgrade baseline.
- Advisory baseline is recorded.

Actions:
- Upgrade Tauri Rust crates, JS packages, CLI, and plugins as coherent sets.
- Upgrade Angular major-by-major from 17.3 to the selected stable target with compatible TypeScript, zone.js, rxjs, ng-bootstrap, ngx-toastr, and keyboard shortcut peers.
- Add Rust advisory policy and JS audit policy.
- Fix Cargo license/repository metadata or document a deliberate policy.

Expected artifacts:
- package.json and pnpm-lock.yaml: upgraded JS dependency graph.
- src-tauri/Cargo.toml and src-tauri/Cargo.lock: upgraded Rust dependency graph.
- src-tauri/deny.toml: cargo-deny advisories, bans, licenses, and sources policy.
- docs/security-advisory-exceptions-2026-06-27.md: package, advisory, severity, justification, compensating control, owner, and expiry for any accepted exception.
- docs/dependency-upgrade-log-2026-06-27.md: ordered commits, upgrade batches, and rollback notes.

Exit gates:
- pnpm install --frozen-lockfile
- pnpm audit --audit-level high --prod
- cd src-tauri && cargo audit
- cd src-tauri && cargo deny check advisories bans licenses sources
- Phase 4 build/test/clippy gates still pass.

99/100 gate: no unowned high/critical production vulnerability remains, every exception has expiry and owner, and upgrades are bisectable with no feature work mixed in.

## Phase 6 - CI, Packaging, Desktop Release, Android, And iOS Readiness

Owner: release workflow lane.

Entry gates:
- Phase 5 dependency and test gates are green locally.
- Fork namespace policy is confirmed.

Actions:
- Split fast PR validation from slow platform packaging.
- Use Corepack/pnpm, pinned Node/Rust, lockfile-keyed caches, least-privilege GitHub permissions, and MaTriXy/GHCR namespace.
- Add desktop smoke validation for Ubuntu, Windows, macOS Intel, and macOS ARM where runners support it.
- Separate unsigned validation from signed publishing.
- Add concrete mobile readiness gates or write explicit waivers.

Expected artifacts:
- .github/workflows/ci.yml: fast PR gates for pnpm install, Angular build/test/lint, Rust fmt/clippy/test, audit checks.
- .github/workflows/platform-smoke.yml: Ubuntu/Windows/macOS desktop smoke matrix.
- .github/workflows/release.yml: signed release path with secret boundaries.
- .github/dependabot.yml: grouped dependency update policy if retained by maintainers.
- Dockerfile: Corepack/pnpm and MaTriXy namespace updates.
- docs/release-readiness-2026-06-27.md: desktop artifacts, signing/notarization/MSI/Linux packaging, rollback, secrets, and publishing checklist.
- docs/mobile-readiness-2026-06-27.md: Android/iOS readiness results or waivers.
- src-tauri/gen/android/**: generated/updated Android project if mobile initialization is accepted.
- src-tauri/gen/apple/**: generated/updated iOS project if mobile initialization is accepted.
- flatpak/dev.fredol.open-tv.metainfo.xml and src-tauri/linux/custom.desktop: packaging metadata reviewed for fork/release correctness.

Desktop exit gates:
- pnpm exec tauri info
- pnpm exec tauri build -- --debug
- git diff --check

Android concrete readiness gates:
- pnpm exec tauri android init if src-tauri/gen/android is absent and mobile support is in scope.
- test -d src-tauri/gen/android
- test -n "$ANDROID_HOME" || test -n "$ANDROID_SDK_ROOT"
- java -version
- pnpm exec tauri android build --debug
- If build cannot run, docs/mobile-readiness-2026-06-27.md must include an Android waiver with commands attempted, missing SDK/NDK/JDK/signing prerequisite, owner, target CI runner, expiry date, and issue link.

iOS concrete readiness gates:
- pnpm exec tauri ios init if src-tauri/gen/apple is absent and mobile support is in scope.
- test -d src-tauri/gen/apple
- xcodebuild -version
- xcrun simctl list devices available
- pnpm exec tauri ios build --debug
- If build cannot run, docs/mobile-readiness-2026-06-27.md must include an iOS waiver with commands attempted, missing Xcode/Apple Team/signing/profile/simulator prerequisite, owner, macOS runner requirement, expiry date, and issue link.

99/100 gate: PR CI runs without release secrets; release jobs document secret boundaries; desktop artifacts and rollback are documented; Android/iOS have either passing commands or explicit scoped waivers.

## Phase 7 - Product Roadmap After Foundations

Owner: product/latest-features lane.

Entry gates:
- Phases 3 through 6 are green or explicitly waived by the integration lead in docs/modernization-waivers-2026-06-27.md.

Actions:
- Convert latest-feature demand into fork issues/milestones after foundational gates.
- Cover VLC/external player support, import/export/backup/sync, provider robustness, EPG/catchup/download queue reliability, Android/iOS follow-through, accessibility, keyboard/remote navigation, search/list/favorites improvements, and upstream PR triage.
- Require security, test, release, and rollback acceptance criteria for every feature.

Expected artifacts:
- docs/latest-features-roadmap-2026-06-27.md: prioritized roadmap with dependencies on foundation gates.
- docs/feature-gate-template-2026-06-27.md: issue template for feature acceptance, tests, rollback, and security checks.
- docs/github-issues-created-2026-06-27.md: issue numbers, milestones, owners, and links after gh issue create runs.

Exit gates:
- test -s docs/latest-features-roadmap-2026-06-27.md
- test -s docs/feature-gate-template-2026-06-27.md
- rg -n 'security gate|test gate|rollback|owner|dependency' docs/latest-features-roadmap-2026-06-27.md docs/feature-gate-template-2026-06-27.md

99/100 gate: no product feature may begin from a red security, dependency, test, or release foundation unless a waiver names owner, risk, compensating controls, and expiry.

## Owner Lanes

- integration-lead: owns the materialized plan, baseline, worktree map, merge branch, phase gates, shared-file arbitration, waiver log, and final origin-only push.
- security-hardening: owns #424 remediation, adjacent Tauri/media-player security, SECURITY.md, security issue templates, sanitizer modules, mpv/restream/CSP/shell/TLS/Xtream fixes, and security regression tests.
- dependency-modernization: owns pnpm policy, Node/Rust pins, package and Cargo manifests/locks, Tauri/Angular upgrades, audit policy, and dependency exception logs.
- test-ci-repair: owns Angular TestBed helpers, Tauri mocks, Angular behavior specs, Rust regression tests, and deterministic quality scripts.
- release-workflow: owns GitHub Actions, Dockerfile, packaging docs, desktop platform smoke, Android/iOS readiness docs, release secret boundaries, artifact policy, and rollback policy.
- product/latest-features: owns feature roadmap docs, GitHub issue/milestone creation, acceptance templates, and post-foundation product sequencing.

## Global Acceptance Criteria

- docs/open-tv-modernization-workplan-2026-06-27.md exists and contains this integrated plan.
- All pushes are origin-only, upstream push URL is disabled, and dry-run upstream push fails before implementation.
- Every phase lists exact artifacts, entry gates, exit gates, owner, and 99/100 gate.
- Android/iOS have concrete readiness commands or explicit waivers in docs/mobile-readiness-2026-06-27.md.
- Security #424 classes plus adjacent repo findings are covered by tests or documented manual proof.
- pnpm is the only JS package manager and frozen install works from a clean checkout.
- Angular and Rust quality gates pass on pinned toolchains.
- No unowned high/critical production JS or Rust vulnerabilities remain.
- CI mirrors local quality gates and separates unsigned validation from signed release publishing.
- Product feature work is blocked until security, dependency, testing, and release foundations are green or explicitly waived.

## 99/100 Rubric

Mandatory blockers: missing docs/open-tv-modernization-workplan-2026-06-27.md, missing per-phase artifacts, upstream push not mechanically blocked, missing mobile gates/waivers, or feature work before foundation gates caps the score at 96 or lower.

Scoring target:
- 15 points fork safety: origin-only push, disabled upstream push URL, dry-run proof, worktree isolation, no force-push main.
- 15 points security: complete #424 and adjacent Tauri/media coverage with tests or manual proofs.
- 15 points dependency/toolchain: one package manager, pinned toolchains, deterministic locks, audit policy.
- 15 points tests: Angular/Rust behavior gates green and mirrored in CI.
- 15 points release/mobile: desktop CI and release docs plus Android/iOS commands or scoped waivers.
- 10 points agentability: disjoint owner lanes, exact artifacts, and shared-file arbitration.
- 10 points product sequencing: latest features gated behind safe foundations with rollback criteria.
- 5 points documentation quality: baseline, waiver, worktree, migration, dependency, release, mobile, and roadmap docs are materialized at exact paths.

A 99+ score requires every mandatory blocker resolved and at most one minor non-blocking documentation nit with a named owner and expiry.

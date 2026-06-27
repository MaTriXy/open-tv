# Security Policy

## Public Issue Safety

Do not post private playlist URLs, provider credentials, account tokens, exploit details, or sensitive logs in public GitHub issues, discussions, pull requests, screenshots, or attachments.

If a report needs private data to reproduce, share only a redacted summary in public and use a private disclosure channel for the sensitive details. Redact playlist hosts, usernames, passwords, API keys, bearer tokens, cookies, local file paths, IP addresses, and stream URLs from logs.

## Reporting Vulnerabilities

For vulnerabilities, use GitHub private vulnerability reporting when it is available for this repository. If private vulnerability reporting is unavailable, open a public issue that contains only a high-level request for a private security contact and no exploit steps or sensitive data.

Include privately:

- Affected version, platform, and installation source.
- A concise impact summary.
- Minimal reproduction steps that avoid real provider credentials.
- Redacted logs or synthetic test data.

Do not include privately unless requested: real playlist contents, production credentials, paid provider URLs, session cookies, tokens, or complete exploit chains.

## Supported Versions

Security triage currently targets the active modernization branch and the latest public release. Older builds may be asked to reproduce on the latest release before investigation.

## Handling Expectations

Reports are triaged for reproducibility, impact, and whether public disclosure would put users or providers at risk. Accepted fixes should include regression coverage or documented manual verification before release.

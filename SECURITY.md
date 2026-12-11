# Security Policy

## Supported versions

Only the latest release of LuciRift Fileshare receives security updates. Older
versions do not. Keep your deployment current — you can automate image updates
with a tool such as [Watchtower](https://github.com/containrrr/watchtower).

| Version | Supported |
| ------- | --------- |
| latest  | ✅        |
| older   | ❌        |

## Reporting a vulnerability

**Please do not open a public issue for a security problem** — that discloses it
to everyone running the software before a fix exists.

Instead, use GitHub's private vulnerability reporting:

1. Go to the [Security tab](https://github.com/LuciRift/LuciRift-Share/security/advisories/new)
2. Click **Report a vulnerability**

Please include what you can of: affected version, configuration (storage
provider, auth method, whether it sits behind a reverse proxy), reproduction
steps, and the impact you believe it has.

You can expect an acknowledgement within 7 days. If a report is confirmed, a fix
and an advisory will be published together, and you will be credited unless you
ask otherwise.

## Scope

In scope: this repository, and the published
`ghcr.io/lucirift/lucirift-share` image.

Out of scope: vulnerabilities in the upstream
[Pingvin Share](https://github.com/stonith404/pingvin-share) or
[OttrBox](https://github.com/aottr/ottrbox) projects that do not affect this
fork, findings that require an already-compromised admin account, and reports
whose only impact is denial of service against your own instance by its own
administrator.

## Hardening notes for operators

- Terminate TLS in front of the container and set `TRUST_PROXY=true` **only**
  then. With it enabled, any client that can reach the container directly can
  spoof its source IP and bypass rate limits.
- Keep `share.allowUnauthenticatedShares` disabled unless you intend the
  instance to be an open uploader.
- Enable ClamAV scanning if you accept uploads from untrusted users.
- Serve downloads from a separate hostname if you enable inline previews, so
  that a malicious upload cannot reach the app's own origin.

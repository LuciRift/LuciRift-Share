<div align="center">

# LuciRift Fileshare

A self-hosted file sharing platform and an alternative to WeTransfer.

[![CI](https://github.com/LuciRift/LuciRift-Share/actions/workflows/ci.yml/badge.svg)](https://github.com/LuciRift/LuciRift-Share/actions/workflows/ci.yml)
[![Docker](https://github.com/LuciRift/LuciRift-Share/actions/workflows/docker.yml/badge.svg)](https://github.com/LuciRift/LuciRift-Share/actions/workflows/docker.yml)
[![License: BSD-2-Clause](https://img.shields.io/badge/License-BSD--2--Clause-blue.svg)](./LICENSE)

</div>

---

## ✨ Features

- Share files using a link
- Unlimited file size (restricted only by disk space)
- Set an expiration date for shares
- Secure shares with visitor limits and passwords
- Email recipients
- Reverse shares
- OIDC and LDAP authentication
- TOTP two-factor authentication
- Integration with ClamAV for malware scanning
- Multiple storage providers: local disk and S3

## ⌨️ Setup

### Docker (recommended)

1. Download the [`docker-compose.yml`](./docker-compose.yml) file
2. Run `docker compose up -d`

The website is then listening on `http://localhost:3000`.

The image is published to the GitHub Container Registry:

```
ghcr.io/lucirift/lucirift-share:latest
```

### Building locally

```
docker compose -f docker-compose.local.yml up -d --build
```

## ⚙️ Configuration

Everything can be configured from the admin UI after the first user is created.
Alternatively, mount a `config.yaml` based on
[`config.example.yaml`](./config.example.yaml) at `/opt/app/config.yaml`; note
that doing so makes the configuration read-only in the UI.

If you run behind a reverse proxy, set `TRUST_PROXY=true` so that client IP
addresses are read from `X-Forwarded-For`. Leave it unset otherwise — when it is
enabled, anything that can reach the container can spoof its own IP address.

## 📚 Documentation

Full installation options and advanced configuration live in the
[documentation](https://lucirift.github.io/LuciRift-Share).

> **Publishing the docs:** the `docs.yml` workflow deploys the site to GitHub
> Pages. It needs *Settings → Pages → Build and deployment → Source* set to
> **GitHub Actions** once, which cannot be done from a workflow.

## 🔁 Continuous integration

| Workflow | What it does |
| --- | --- |
| `ci.yml` | Lint, typecheck and build the backend, frontend and docs; replay the migrations and seed against an empty database twice, so an upgrade is proven to be a no-op; `caddy validate` on both Caddyfiles |
| `system-tests.yml` | The newman API suite |
| `compose.yml` | Validates both compose files, builds the stack from the checkout, waits on the container healthcheck and runs the smoke test through Caddy |
| `docker.yml` | Builds the image; on a release pushes `linux/amd64,linux/arm64` to `ghcr.io/lucirift/lucirift-share` with cosign signatures, an SBOM and provenance |
| `security.yml` | `npm audit` per workspace, Trivy over the checkout and the image, actionlint and zizmor |
| `codeql.yml` | CodeQL, `security-extended` |
| `docs.yml` | Builds and deploys the documentation to GitHub Pages |
| `release.yml` | On a `v*` tag: runs CI, creates the release, then builds and publishes the image |

```bash
# The smoke test can be run against anything, including a local dev backend.
./scripts/ci/smoke-test.sh http://localhost:3001
SMOKE_API_ONLY=1 ./scripts/ci/smoke-test.sh http://localhost:8080
```

The audit gate covers production dependencies at high severity and above.
Development findings are reported but do not fail the build: they come from
`newman`, whose advisories live in `postman-runtime` with no fixed release —
npm's own remediation is a downgrade — and a permanently red pipeline is one
nobody reads.

> **One-time repository settings**, which no workflow can set for itself:
>
> - *Settings → Pages → Source* → **GitHub Actions**, for `docs.yml`.
> - *Settings → Actions → General → Workflow permissions* → allow **GitHub
>   Actions to create and approve pull requests** is not needed, but
>   `release.yml` does need the default `GITHUB_TOKEN` to be able to create
>   releases (**Read and write permissions**).

## 🔒 Security

Please report vulnerabilities privately — see [SECURITY.md](./SECURITY.md).
Do not open a public issue for a security problem.

## 🤝 Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md).

## 📄 License and attribution

LuciRift Fileshare is released under the
[BSD 2-Clause License](./LICENSE).

It is a fork of [OttrBox](https://github.com/aottr/ottrbox), which is itself a
fork of [Pingvin Share](https://github.com/stonith404/pingvin-share) by Elias
Schneider. Both upstream projects are unmaintained. Original copyright notices
are retained in [LICENSE](./LICENSE) and [NOTICE](./NOTICE).

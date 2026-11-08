---
title: The CLI
description: "Check an AuthStack backend from the command line with authstack check, to confirm it answers and each provider redirects as set up, and print appsettings hints."
---

`@authstackid/authstack-cli` checks a running AuthStack backend from the outside. It asks the backend what it has
configured, then confirms each provider sends the browser where you meant. It is for the minute after you have
changed a client id, a callback address or a tenant, and the sign-in button does something odd.

## Install

```bash
npm install -g @authstackid/authstack-cli
```

Or run it without installing:

```bash
npx @authstackid/authstack-cli check
```

It needs Node.js 18 or later and has no runtime dependencies.

## authstack check

```bash
authstack check                                  # http://localhost:5047/authstack
authstack check --api https://api.example.com/authstack
authstack check --api localhost:5000 --provider github
authstack check --api localhost:5000 --no-follow
```

| Flag | What it does |
|---|---|
| `--api <url>` | The backend's AuthStack base URL. `http://localhost:5047/authstack` by default. A bare host and port, such as `localhost:5000`, gets `http://` and `/authstack` added |
| `--provider <id>` | Check one provider, such as `github`, and not all of them |
| `--no-follow` | Stop at the redirect, without following it to the provider |

The command exits `0` when every check passes and `1` when one fails or the backend cannot be reached, so it can gate a
deployment.

### What it checks

First, `GET /providers` confirms the backend answers and lists at least one provider. The command prints each
provider's id and type, then checks them one by one.

For each OAuth or OIDC provider, then:

1. `GET /oauth/login?provider=<id>` answers with a `302` redirect to the provider's authorization page.
2. The redirect's address is what it should be: the **host** of the provider's authorization server (for Google, GitHub
   and Microsoft), the **`redirect_uri`**, which has to be your `{BackendUrl}/{prefix}/oauth/callback`, the
   **`response_type`** (`code`) and the **scope**.
3. Unless `--no-follow` is set, it follows the redirect, to confirm the provider accepts the `client_id` and the
   `redirect_uri`.

For a magic link provider, `POST /magic-link/send` with no email has to answer `400`, and `GET /magic-link/verify` with no
token a `302` to your frontend's callback route with `error=token_invalid`: the routes exist, and the email sender is set
up.

Passkeys have no step of their own yet: the command treats every provider that is not magic link as an OAuth one.

## authstack hint

```bash
authstack hint
```

Prints example `appsettings.json` blocks for the top-level settings, an OAuth provider, an OIDC provider and magic
link, to copy from. It touches no backend.

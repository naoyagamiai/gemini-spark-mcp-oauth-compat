# Gemini Spark MCP OAuth Compatibility

This repository is a minimal, evidence-backed compatibility reference for connecting a Gemini Spark custom app to a remote Model Context Protocol (MCP) server.

It documents a successful end-to-end path using:

- a pre-registered OAuth client entered through Spark's advanced settings;
- Authorization Code with PKCE (`S256`);
- an explicit HTTP `302` response from the authorization approval handler;
- a successful token exchange; and
- authenticated MCP discovery and tool calls.

No private endpoint, credential, OAuth code, token, state value, account identifier, IP address, or user identity is included.

## Why this exists

The Spark custom-app connection UI can fail or stop progressing without exposing enough protocol detail to diagnose the failure. Google documents an advanced static-credential path for servers that do not support dynamic client registration, but implementers still need interoperable callback behavior and useful diagnostics.

This repository records one reproducible implementation result. It does **not** claim that every `303` response fails, nor that Google intentionally blocks third-party MCP servers.

## Verified result

| Stage | Verified outcome |
| --- | --- |
| OAuth authorization request | Reached the remote authorization endpoint |
| User approval | Accepted by the remote server |
| Callback response | Explicit `302` to the exact registered redirect URI |
| PKCE | `S256` challenge and verifier accepted |
| Token exchange | Successful |
| MCP authentication | Authenticated requests accepted |
| MCP execution | A real read-only tool returned structured data |

The same integration had previously stalled after an authorization response implemented with `303`. Changing only the authorization redirect status to `302`, matching Cloudflare's official Workers OAuth Provider example, was followed by a successful callback, token exchange, and authenticated MCP calls. This is an observed compatibility result, not proof that Spark universally rejects `303`.

## Minimal implementation

```ts
import { createOAuthAuthorizationRedirect } from "./src/oauth-authorization-redirect.js";

return createOAuthAuthorizationRedirect(registeredRedirectUri);
```

The helper validates that the redirect location is an absolute URL and always emits the tested status:

```http
HTTP/1.1 302 Found
Location: https://oauth-redirect.example.test/r/custom-app?code=...&state=...
```

## Run the regression test

```bash
npm install
npm test
npm run typecheck
```

## Implementation checklist

1. Register the exact redirect URI presented by the Spark custom-app flow.
2. Use a pre-registered client ID and secret in Spark's advanced settings when dynamic client registration is unavailable or incompatible.
3. Require PKCE `S256` and verify the code verifier at the token endpoint.
4. Bind each authorization code to the client ID, redirect URI, PKCE challenge, and a short expiration.
5. Return the authorization result with an explicit `302` to the registered redirect URI.
6. Make authorization codes single-use and rotate refresh tokens where supported.
7. Log protocol stages and status classes, but redact credentials, codes, tokens, state, verifier, and personal data.
8. Verify success with an authenticated MCP tool call; do not treat the authorization page alone as completion.

## Sources

- [Google Gemini Help: Use custom apps in Gemini](https://support.google.com/gemini/answer/17209137)
- [Cloudflare Workers OAuth Provider](https://github.com/cloudflare/workers-oauth-provider)
- [Home Assistant MCP issue #1787: OAuth fails when connecting from Gemini Spark](https://github.com/homeassistant-ai/ha-mcp/issues/1787)
- [Home Assistant MCP PR #1880: legacy OAuth mode for OAuth-only MCP clients](https://github.com/homeassistant-ai/ha-mcp/pull/1880)
- [OAuth 2.0 Authorization Server Metadata (RFC 8414)](https://www.rfc-editor.org/rfc/rfc8414)
- [Best Current Practice for OAuth 2.0 Security (RFC 9700)](https://www.rfc-editor.org/rfc/rfc9700)

## Responsible reporting

Reproductions should describe observable requests, responses, and UI behavior. Product motive should not be asserted without evidence. See [the redacted evidence report](evidence/2026-08-03-redacted-interoperability-report.md) for the fact-versus-inference boundary used here.

## License

MIT

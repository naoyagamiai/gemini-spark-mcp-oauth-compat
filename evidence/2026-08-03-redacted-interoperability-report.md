# Redacted Gemini Spark MCP OAuth Interoperability Report

Date: 2026-08-03

Status: Reproduced success after callback hardening

Scope: Gemini Spark custom app to a third-party remote MCP server

## Executive result

A third-party remote MCP server successfully connected to Gemini Spark using a pre-registered OAuth client, Authorization Code with PKCE `S256`, an explicit `302` authorization callback, token exchange, authenticated MCP requests, and a real read-only tool call.

## Evidence boundary

The raw evidence contains private infrastructure and authentication material and is intentionally not published. The maintainer verified the following stage-level facts from service telemetry and application readback:

1. Spark reached the server's OAuth and MCP metadata endpoints.
2. The authorization endpoint received a valid request containing a cross-origin Google-hosted redirect URI and a PKCE `S256` challenge.
3. The user approved the request.
4. With a `303` authorization response, the observed browser flow did not proceed to token exchange in repeated attempts.
5. After changing the authorization response to an explicit `302`, the flow proceeded to the token endpoint.
6. The token endpoint returned success.
7. Subsequent authenticated MCP requests returned success.
8. A real read-only MCP tool returned structured application data in Spark.

Only protocol stages, status classes, deployment version correlation, and final tool readback were retained for this public report. Credentials, codes, tokens, OAuth state, PKCE verifier, account identifiers, IP addresses, private domains, and user identity were excluded.

## Controlled change

The compatibility change was deliberately narrow:

```diff
- return Response.redirect(redirectLocation, 303);
+ return Response.redirect(redirectLocation, 302);
```

All other OAuth bindings and protocol behavior were preserved. Targeted tests asserted the exact redirect status before deployment.

## Fact versus inference

### Confirmed facts

- Google provides a Spark custom-app interface for remote MCP integrations.
- Google's help material describes advanced client credentials for an MCP server that does not support dynamic client registration.
- Spark used Authorization Code with PKCE `S256` in the observed flow.
- A static client plus explicit `302` callback completed token exchange and authenticated MCP execution in this implementation.
- Cloudflare's Workers OAuth Provider reference uses `302` for the authorization redirect.
- Home Assistant MCP maintainers added a legacy/static OAuth mode for OAuth-only clients and discussed Gemini Spark interoperability publicly.

### Supported implementation inference

Using an explicit `302` is the lowest-risk compatibility choice for a Cloudflare Workers OAuth Provider implementation targeting Spark because it matches the provider's reference behavior and passed the recorded end-to-end test.

### Not established

- That Spark universally rejects `303`.
- That dynamic client registration can never work with Spark.
- That Google intentionally prevents third-party MCP servers from connecting.
- That subscription status caused the observed callback behavior.

## Product-impact finding

The principal product problem is insufficient diagnostics. A stalled connection UI did not identify whether failure occurred at registration, authorization, redirect consumption, token exchange, or MCP authentication. This creates avoidable debugging cost for paying users and third-party implementers even when an interoperable OAuth path exists.

## Recommended vendor improvements

1. Display the failed OAuth stage and a redacted protocol error.
2. Document the exact advanced credential fields and redirect-URI contract.
3. Publish a conformance-tested remote MCP OAuth example.
4. Clarify supported redirect status behavior.
5. Provide a reset action that clears only the pending OAuth transaction instead of requiring repeated full retries.

## Reproduction outcome matrix

| Configuration | Authorization reached | Token exchange | Authenticated MCP call | Result |
| --- | ---: | ---: | ---: | --- |
| Observed implementation with `303` callback | Yes | No observed request | No | Stalled |
| Static client + PKCE `S256` + explicit `302` | Yes | Yes | Yes | Passed |

This matrix is intentionally limited to the observed environment and should not be treated as a universal browser or product conformance result.

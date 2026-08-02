# Security Policy

## Reporting

Do not open a public issue containing credentials, authorization codes, access or refresh tokens, OAuth state values, PKCE verifiers, private endpoints, account identifiers, IP addresses, or user identity.

Report a security-sensitive problem privately to the repository owner through GitHub's private vulnerability reporting feature when it is enabled.

## Reproduction hygiene

- Use example domains and redacted identifiers in public artifacts.
- Record protocol stage and status class instead of raw authentication payloads.
- Treat authorization codes as credentials even when they are short-lived and single-use.
- Rotate any secret that is accidentally exposed before publishing a report.
- Never attach raw browser exports or service telemetry without reviewing every field.

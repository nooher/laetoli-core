# Security Policy — Laetoli app

## Reporting a vulnerability
Email **security@laetoli.tz** with details and reproduction steps. Do not open public issues
for security matters. We acknowledge within 3 business days and aim to remediate critical
issues within 14 days.

## Controls
- **Auth:** Supabase Auth (bcrypt, JWT) + MFA (TOTP). RBAC + per-SEZ scope.
- **Authorization:** Row-Level Security on every table; config/reference admin-only;
  allocations restricted to management roles.
- **Audit:** `digital_twin_events` is append-only and tamper-evident (SHA-256 hash chain).
- **Transport/headers:** HTTPS only; CSP, HSTS, X-Frame-Options, nosniff, Referrer-Policy.
- **Secrets:** never committed; only the public anon key ships. Service-role key stays in
  CI/ops secret stores. Rotate via the Supabase dashboard.
- **Supply chain:** `npm audit` in CI; pinned dependencies; CI runs lint + tests + build.

## Data protection
Aligns with the Tanzania Personal Data Protection Act (2022). Production hosting is in-country
(sovereign cloud / government data centre) with daily backups and tested disaster recovery.

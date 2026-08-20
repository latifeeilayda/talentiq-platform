# Security Policy

## Supported version

Security fixes are applied to the latest version on the `main` branch.

## Reporting a vulnerability

Do not open a public issue for a suspected vulnerability. Use GitHub's private vulnerability reporting feature and include reproduction steps, affected endpoints, and impact. Please allow reasonable time for investigation before public disclosure.

## Deployment checklist

Before exposing TalentIQ to the internet:

- Set `SEED_DATA=false` and remove demo identities.
- Replace all database credentials and use a randomly generated Base64 JWT secret.
- Terminate TLS at a trusted reverse proxy.
- Restrict CORS to the production origin.
- Replace Hibernate schema updates with reviewed database migrations.
- Add refresh-token rotation, revocation, login rate limits, and account lockout.
- Scan uploaded files and move them to encrypted object storage.
- Define consent, data export, deletion, and retention workflows.
- Add audit logs, monitoring, backups, and dependency scanning.
- Perform threat modeling and an accessibility/privacy review.

The repository is a portfolio-grade reference implementation, not a certified production hiring system.

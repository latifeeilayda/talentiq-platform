# Contributing

1. Create a branch from `main`.
2. Keep API changes backward compatible or document the migration.
3. Add tests for new business rules.
4. Run `mvn verify`, `npm run lint`, `npm run build`, and `docker compose build`.
5. Open a pull request with the problem, solution, screenshots, and verification notes.

Use clear commits such as `feat(matching): add configurable skill weights` or `fix(cv): reject malformed PDF uploads`.

# TalentIQ Architecture

## Modules

| Layer | Responsibility |
|---|---|
| React web app | Candidate and recruiter workflows, responsive UI, charts, form validation |
| REST controllers | HTTP contracts, validation, role guards, status codes |
| Domain services | Authentication, profile management, CV parsing, matching, pipeline, assessment |
| Persistence | JPA repositories and PostgreSQL entities |
| File storage | Sanitized server-generated CV paths in a persistent Docker volume |

## Data model

```mermaid
erDiagram
    USER ||--o| CANDIDATE_PROFILE : owns
    USER ||--o{ JOB_POST : creates
    CANDIDATE_PROFILE ||--o| CV_DOCUMENT : uploads
    CANDIDATE_PROFILE ||--o| ASSESSMENT_RESULT : completes
    CANDIDATE_PROFILE ||--o{ JOB_APPLICATION : submits
    JOB_POST ||--o{ JOB_APPLICATION : receives
    CANDIDATE_PROFILE ||--o{ CANDIDATE_SKILL : has
    JOB_POST ||--o{ JOB_REQUIRED_SKILL : requires
```

`USER.role` separates `CANDIDATE` and `RECRUITER`. A candidate has one structured profile, at most one active CV record, and at most one assessment result. A unique database constraint prevents duplicate applications to the same job.

## Request flow

1. The web app stores the authenticated session locally and attaches `Authorization: Bearer <token>`.
2. The JWT filter validates the signature and loads the user authority.
3. Route and method security enforce role boundaries.
4. Controllers validate input DTOs before calling a domain service.
5. Services enforce ownership and workflow rules, then use JPA repositories.
6. DTO responses prevent password hashes, internal paths, and extracted CV text from leaving the API.

## Trust boundaries

- The browser is untrusted; all permissions are rechecked in the backend.
- Uploaded CVs are untrusted; size, extension, filename, and destination path are validated.
- A match score is advisory. The system exposes its factors and skill gaps so a human can challenge it.
- Demo seed accounts are development conveniences, not production identities.

## Production evolution

For production, replace `ddl-auto=update` with Flyway migrations; store documents in encrypted object storage; scan uploads; use a managed secrets system; implement audit events and data-retention jobs; rotate access/refresh tokens; and evaluate matching behavior across protected groups before any operational use.

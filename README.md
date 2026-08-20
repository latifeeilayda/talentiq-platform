# TalentIQ

### AI-Powered Talent Matching and Recruitment Intelligence Platform

![TalentIQ dashboard preview](docs/talentiq-dashboard-preview.svg)

TalentIQ is a full-stack HR technology platform that helps candidates build structured talent profiles and helps recruiters parse CVs, calculate transparent job compatibility scores, rank applicants, and manage the complete hiring pipeline.

The project is inspired by real recruitment-intelligence workflows, but its product identity, data model, matching rules, source code, and interface are original. It runs without a paid AI API or external account.

[![Java](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.5.16-6DB33F?logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker_Compose-ready-2496ED?logo=docker&logoColor=white)](https://docs.docker.com/compose/)
[![License](https://img.shields.io/badge/License-MIT-35d0ba.svg)](LICENSE)

## Why this project matters

Most portfolio applications stop at CRUD screens. TalentIQ models an actual business process: candidates share evidence, recruiters define requirements, a transparent algorithm explains fit, and each application moves through a controlled workflow.

The platform deliberately uses explainable rules instead of a black-box hiring decision. Match scores support human review; they never make an automatic employment decision.

## Features

### Candidate workspace

- Secure candidate registration and JWT login
- Structured profile with experience, education, languages, skills, and certifications
- PDF, DOCX, and TXT resume upload (maximum 10 MB)
- Local CV text extraction and keyword-based skill detection
- Job discovery with live, explainable compatibility previews
- One-click applications and hiring-stage tracking
- Six-dimension behavioral self-assessment with radar visualization

### Recruiter workspace

- Role-protected recruiter dashboard
- Job creation, publishing, closing, and reopening
- Required and preferred skill definitions
- Candidate pool with profile and assessment signals
- Applicants ranked by compatibility score
- Hiring pipeline stages: `APPLIED`, `SCREENING`, `SHORTLISTED`, `INTERVIEW`, `OFFER`, `REJECTED`, `HIRED`
- Status analytics and top-match overview

### Engineering

- Java 21 and Spring Boot REST API
- Spring Security, BCrypt, stateless JWT authentication, and method-level authorization
- PostgreSQL persistence with JPA/Hibernate
- React, Vite, Axios, React Router, Recharts, and Tailwind CSS
- Docker Compose production-like environment
- Swagger/OpenAPI and a Postman collection
- Seeded demo data, backend tests, frontend lint/build, and GitHub Actions CI
- Health checks, non-root backend container, persistent database and CV volumes

## Quick start with Docker

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) with Docker Compose
- At least 4 GB of free memory for the initial image build

### Start

```bash
git clone https://github.com/latifeeilayda/talentiq-platform.git
cd talentiq-platform
docker compose up --build
```

Windows users can double-click `start-windows.bat`. macOS/Linux users can run:

```bash
chmod +x start.sh
./start.sh
```

Open the application at **http://localhost:3000**.

| Resource | URL |
|---|---|
| Web application | http://localhost:3000 |
| Swagger UI (through the web container) | http://localhost:3000/swagger-ui/index.html |
| Backend health | http://localhost:3000/actuator/health |

> If port `3000` is already in use, create a `.env` file and set `APP_PORT=3003`. Then open the application at `http://localhost:3003`.

To stop the project:

```bash
docker compose down
```

To stop it and remove demo database/CV volumes:

```bash
docker compose down -v
```

## Demo accounts

Seed data is enabled by default and only runs on an empty database.

| Role | Email | Password |
|---|---|---|
| Recruiter | `recruiter@talentiq.dev` | `Recruiter123!` |
| Candidate | `candidate@talentiq.dev` | `Candidate123!` |

These credentials are strictly for local demonstration. Change or disable them before deployment with `SEED_DATA=false`.

## System architecture

```mermaid
flowchart TD
    UI["React candidate & recruiter UI"] -->|JWT REST requests| API["Spring Boot API"]
    API --> SEC["Security & role authorization"]
    API --> CV["CV parser & skill extraction"]
    API --> MATCH["Explainable matching engine"]
    SEC --> DB[(PostgreSQL)]
    CV --> FILES[(CV volume)]
    CV --> DB
    MATCH --> DB
```

See [Architecture and data model](docs/ARCHITECTURE.md) for modules, entity relationships, trust boundaries, and design decisions.

## Matching algorithm

TalentIQ produces a score from six visible factors. Requirements with no configured constraint award full points so missing job configuration does not penalize candidates.

| Factor | Weight | Calculation |
|---|---:|---|
| Required skills | 45% | matched required skills ÷ all required skills |
| Preferred skills | 15% | matched preferred skills ÷ all preferred skills |
| Experience | 15% | candidate years ÷ minimum years, capped at 100% |
| Education | 10% | candidate education meets or exceeds minimum |
| Language | 5% | required language is represented in the profile |
| Work preference | 10% | remote/location preference is compatible |

The result includes matched skills, missing mandatory skills, six score components, and a rule-generated recruiter insight. Full details and examples are in [Matching Algorithm](docs/MATCHING_ALGORITHM.md).

## API overview

| Area | Main endpoints |
|---|---|
| Authentication | `POST /api/auth/register`, `POST /api/auth/login` |
| Candidate | `GET/PUT /api/candidates/me`, `POST /api/candidates/me/cv` |
| Jobs | `GET /api/jobs`, `POST /api/jobs`, `PUT /api/jobs/{id}` |
| Applications | `POST /api/applications/jobs/{jobId}`, `PATCH /api/applications/{id}/status` |
| Matching | `GET /api/matching/jobs/{jobId}/me`, `GET /api/matching/jobs/{jobId}/ranked-candidates` |
| Assessment | `GET /api/assessments/questions`, `POST /api/assessments/submit` |
| Dashboard | `GET /api/dashboard/summary` |

Import [TalentIQ.postman_collection.json](postman/TalentIQ.postman_collection.json) into Postman or use Swagger UI for the full schema.

## Local development without Docker

### Backend

Requirements: Java 21, Maven 3.9+, and PostgreSQL 16.

```bash
cd backend
export DB_URL=jdbc:postgresql://localhost:5432/talentiq
export DB_USERNAME=talentiq
export DB_PASSWORD=talentiq
mvn spring-boot:run
```

### Frontend

Requirements: Node.js 22+ and npm.

```bash
cd frontend
npm install
npm run dev
```

Vite proxies `/api` to `http://localhost:8080` in development.

## Configuration

Copy `.env.example` to `.env` to override Docker defaults. Never commit a real `.env` file.

| Variable | Purpose | Default |
|---|---|---|
| `APP_PORT` | Browser-facing port | `3000` |
| `POSTGRES_DB` | Database name | `talentiq` |
| `POSTGRES_USER` | Database user | `talentiq` |
| `POSTGRES_PASSWORD` | Database password | `talentiq` |
| `JWT_SECRET` | Base64-encoded HMAC key, at least 32 bytes before encoding | development-only key |
| `SEED_DATA` | Create demo accounts and records on an empty DB | `true` |

## Tests and quality checks

```bash
cd backend && mvn verify
cd ../frontend && npm install && npm run lint && npm run build
cd .. && docker compose build
```

GitHub Actions runs these checks on every push and pull request to `main`.

## Project structure

```text
talentiq-platform/
├── backend/                 Spring Boot API, tests, CV parser, matching engine
├── frontend/                React/Vite responsive application
├── docs/                    Architecture and algorithm documentation
├── postman/                 Ready-to-import API collection
├── .github/                 CI and dependency updates
├── docker-compose.yml       Complete three-service environment
├── start-windows.bat        One-click Windows startup
└── start.sh                 macOS/Linux startup
```

## Security and responsible-use notes

- Passwords are BCrypt-hashed and JWTs are short-lived, stateless credentials.
- Public registration creates candidates only; recruiter accounts must be provisioned.
- CV file type and size are restricted; filenames are sanitized before storage.
- Recruiters can manage only jobs and applications that they own.
- Match and assessment scores are decision-support signals, not hiring decisions.
- For a real deployment, add malware scanning, object storage, audit logs, refresh-token rotation, recruiter provisioning, consent/retention controls, and database migrations.

See [SECURITY.md](SECURITY.md) for the disclosure policy and deployment checklist.

## Roadmap

- Interview scheduling and email notifications
- PDF candidate report export
- Multi-company tenancy and recruiter teams
- Dynamic saved filters
- Consent-aware retention and audit events
- Optional NLP service with model cards and bias evaluation
- Internationalization (English/Turkish)

## License

Released under the [MIT License](LICENSE).

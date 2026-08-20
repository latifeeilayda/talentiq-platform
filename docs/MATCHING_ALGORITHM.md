# Explainable Matching Algorithm

TalentIQ uses a deterministic, rule-based model so candidates and recruiters can inspect why a score was produced. It does not infer personality, protected characteristics, or employability.

## Formula

```text
score = required skill coverage × 45
      + preferred skill coverage × 15
      + experience coverage × 15
      + education compatibility × 10
      + language compatibility × 5
      + work-preference compatibility × 10
```

Coverage values are between `0` and `1`. Experience coverage is capped at `1`. Education is mapped to an ordinal ladder from high school through PhD. English requirements accept a declared level above beginner; other languages use case-insensitive profile matching.

## Example

Job requirements:

- Required: Java, Spring Boot, PostgreSQL, Docker
- Preferred: React, microservices
- Experience: 2 years
- Education: bachelor's degree
- Language: English
- Remote work available

Candidate:

- Skills: Java, Spring Boot, Docker, MySQL
- Experience: 3 years
- Education: bachelor's degree
- English: advanced
- Remote preferred: yes

| Component | Points |
|---|---:|
| 3/4 required skills | 33.75 |
| 0/2 preferred skills | 0 |
| Experience | 15 |
| Education | 10 |
| Language | 5 |
| Work preference | 10 |
| **Total** | **73.8 / 100** |

The response also identifies `PostgreSQL` as the missing mandatory skill. The generated insight labels the candidate a “Potential match” and summarizes skill coverage.

## Responsible limitations

- Keyword equality does not understand equivalent or transferable skills.
- Self-declared experience and language levels are not independently verified.
- The weights reflect a product demonstration, not validated occupational science.
- Scores must not be used as the sole basis for employment decisions.

Future experiments should include human review studies, role-specific weight configuration, calibration, group fairness analysis, and explicit uncertainty indicators.

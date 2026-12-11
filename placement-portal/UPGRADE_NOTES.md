# Placement Portal 2.0 — Prototype upgrade

## Added
- Premium responsive student dashboard and redesigned navigation
- Admin-only contest studio: create/edit/publish contests, questions, hidden test cases, schedule, points
- Student contest list and coding workspace (Python, JavaScript, Java, C++)
- Server-side contest windows, authenticated submissions, persisted results and leaderboards
- Resume Intelligence: client-side TXT/MD upload or pasted resume + job description; transparent skill-keyword comparison
- Applicant page now displays current solved count separately from count at application time

## IMPORTANT: secure code judging
Untrusted student code is **never executed in Express**. Contest submission is disabled until a separate HTTPS Judge0-compatible execution service is configured in `server/.env`:

```
JUDGE0_URL=https://your-secure-judge0-service.example
JUDGE0_API_KEY=your-judge-api-key
```

The Judge0 deployment must be isolated, resource-limited, rate-limited and configured by a trusted administrator. The included adapter uses the Judge0 `/submissions` API and polls results. Ensure your chosen provider accepts `X-Auth-Token`, supports language IDs 71/63/62/54 and limits execution time/memory. No judge keys are included in this ZIP. Until configured, contest authoring, viewing and leaderboards work but code submission is disabled. Do not claim end-to-end contest judging is working until tested with a real judge.

## Resume analyzer scope
TXT and MD files work; PDF/DOCX can be copied and pasted into the text field. The analysis is local in the browser and is a heuristic keyword match, **not** an ATS score, AI prediction, or hiring recommendation. PDF/DOCX extraction and LLM-assisted coaching can be added later.

## Start
1. Copy your existing `server/.env` **privately** into this project's `server/.env` (it is intentionally excluded from the shared ZIP).
2. `cd server && npm install && npm run dev`
3. In another terminal: `cd client && npm install && npm run dev`
4. Log in with your existing student/admin accounts. Admin: Contest studio. Student: Weekly contests and Resume intelligence.
5. `cd server && npm test` and `cd client && npm run build`.

## Before a university launch
- Verify coding profile ownership; `syncStatus.verified` currently means fetched, not owned.
- Add independent tests for contest API, scoring, authorization and concurrency.
- Introduce robust judge isolation and rate limits, anti-cheating controls, monitoring and moderation.
- Implement university identity integration, consent, retention controls, pagination, load tests and accessibility review.
- Review the existing LeetCode/CodeChef fetch integrations and terms before large-scale syncing.

This is a personal/demo prototype, **not** a production-ready university platform.

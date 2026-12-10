# QuadGuard MVP API

Base URL: `<backend URL>/api` (local: `http://localhost:5000/api`).
All endpoints except `GET /health` and `POST /auth/login` need `Authorization: Bearer <JWT>`.

Data comes from DynamoDB table `QuadGuardMVPInspections` (pk `run_id`, sk `record_id`), written by the
processing Lambda as `ROW#001`..`ROW#050` with a `result` map. `STATE` items are ignored. Alert statuses
are written by this backend only, as `ACK#<seq, 3 digits>#<alert>` items `{status, by, at}`.
`DATA_SOURCE=fixture` reads `fixtures/*.json` instead (no AWS).

Roles: `engineer` (view, reports, update alert status), `pm` (view, reports).

| Method | Path | Purpose |
|---|---|---|
| GET | /health | `{status, data_source}` |
| POST | /auth/login | body `{username, password}` -> `{token, user}`. Rate limited per IP |
| GET | /auth/me | current user |
| GET | /runs | `{runs:[{run_id, rows, last_time}]}` |
| GET | /runs/:runId/insights | status counts, flagged, alert counts, ai_mode, latest progress per task, history per round, latest alerts |
| GET | /runs/:runId/inspections?viewpoint=&status= | result rows (no photos) |
| GET | /runs/:runId/alerts | alerts with status `new` / `acknowledged` / `resolved` |
| PATCH | /runs/:runId/alerts/:seq/:alert | engineer only, body `{status:"acknowledged"\|"resolved"}` |
| GET | /runs/:runId/report.pdf | PDF report generated on demand (not stored) |

Users are set in env `USERS_JSON` with bcrypt hashes (`npm run hash-password`). See `.env.example`.
Tests: `npm test` (uses DATA_SOURCE=fixture).

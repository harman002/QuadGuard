# QuadGuard MVP dashboard: deployment

Data flow: robot simulator -> AWS IoT Core -> Lambda `QuadGuardMVPProcess` -> DynamoDB `QuadGuardMVPInspections`
-> **Render backend** (`web/backend`, Express) -> **Netlify frontend** (`web`, React).

The backend only reads processed results (`ROW#nnn` items) and writes alert statuses (`ACK#...` items).
It never reads or stores photos.

Order: 1) IAM user, 2) Render, 3) Netlify, 4) set `FRONTEND_ORIGIN` on Render to the Netlify URL.

---

## 1. IAM user `quadguard-render-api` (least privilege)

The backend's only AWS identity. It may only touch table `QuadGuardMVPInspections` in ap-southeast-2.

| Action | Why |
|---|---|
| `dynamodb:Query` | Read one run (`ROW#` rows and `ACK#` alert statuses) |
| `dynamodb:Scan` | Run list (`GET /api/runs`, projection of run_id/record_id/timestamp only) |
| `dynamodb:GetItem` | Single-item reads |
| `dynamodb:PutItem` | Save alert status items `ACK#<seq>#<alert>` |

Policy `QuadGuardRenderApiPolicy` (account 468204079221):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "QuadGuardMVPInspectionsReadAndAck",
      "Effect": "Allow",
      "Action": ["dynamodb:Query", "dynamodb:Scan", "dynamodb:GetItem", "dynamodb:PutItem"],
      "Resource": "arn:aws:dynamodb:ap-southeast-2:468204079221:table/QuadGuardMVPInspections"
    }
  ]
}
```

No `UpdateItem`, `DeleteItem`, `BatchWriteItem`, other tables, indexes, S3, IoT or Bedrock.
Limitation: IAM cannot restrict `PutItem` to sort keys starting with `ACK#`. The backend code only ever writes
`ACK#` keys, and those keys can never collide with the Lambda's `ROW#`/`STATE` keys.

Creating it with the AWS CLI (ask the team first; it creates a resource and an access key):

```powershell
aws iam create-user --user-name quadguard-render-api --profile quadguard
aws iam put-user-policy --user-name quadguard-render-api --policy-name QuadGuardRenderApiPolicy --policy-document file://render-api-policy.json --profile quadguard
aws iam create-access-key --user-name quadguard-render-api --profile quadguard
```

`render-api-policy.json` is the JSON above, saved locally. Do not commit it to git.
The last command prints the access key **once**. Paste it directly into Render's Environment tab and
never into a file, chat or git. To rotate: create a new key, update Render, then delete the old key.

---

## 2. Render (backend)

Render dashboard -> **New -> Web Service** -> connect the GitHub repo, then:

| Setting | Value |
|---|---|
| Branch | `mvp-integration` (switch to `main` after merge) |
| Root Directory | `backend` |
| Runtime / Language | Node |
| Build Command | `npm ci` |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |
| Region | Singapore (closest to ap-southeast-2 and the site) |
| Auto-Deploy | Yes (on commit) |

If you reuse the existing service (`quadguard-sry3.onrender.com`), change the settings above and **delete the old
env vars** `CLIENT_ORIGIN`, `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_PASSWORD`, `BOOTSTRAP_ADMIN_NAME` and any S3 variables.

Environment variables (Environment tab; all are secret-safe there, none go in git):

| Key | Value |
|---|---|
| `NODE_ENV` | `production` |
| `NODE_VERSION` | `22` |
| `DATA_SOURCE` | `dynamodb` (use `fixture` for a demo without AWS) |
| `TABLE_NAME` | `QuadGuardMVPInspections` |
| `AWS_REGION` | `ap-southeast-2` |
| `AWS_ACCESS_KEY_ID` | access key of `quadguard-render-api` |
| `AWS_SECRET_ACCESS_KEY` | secret of `quadguard-render-api` |
| `FRONTEND_ORIGIN` | Netlify URL, e.g. `https://quadguard.netlify.app` (no trailing slash; comma-separate several) |
| `JWT_SECRET` | random, 32+ characters: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN` | `8h` |
| `USERS_JSON` | see below |
| `LOGIN_RATE_LIMIT` | `10` |

Do **not** set `PORT`; Render provides it.

`USERS_JSON`: one line, bcrypt hashes only, never plain passwords. Make each hash locally:

```powershell
cd backend
npm run hash-password
```

Then build the value (roles: `engineer` = can acknowledge/resolve alerts, `pm` = view + PDF reports):

```json
[{"username":"engineer","name":"Site Engineer","role":"engineer","passwordHash":"$2b$12$..."},{"username":"pm","name":"Project Manager","role":"pm","passwordHash":"$2b$12$..."}]
```

Check after deploy: `https://<render-service>.onrender.com/api/health` returns `{"status":"ok","data_source":"dynamodb"}`.
On the free plan the service sleeps after ~15 minutes idle; the first request then takes up to a minute.
Open the health URL a minute before the demo.

---

## 3. Netlify (frontend)

Netlify -> **Add new site -> Import an existing project** -> the same GitHub repo, then:

| Setting | Value |
|---|---|
| Branch to deploy | `mvp-integration` (switch to `main` after merge) |
| Base directory | *(empty: repo root)* |
| Build command | `npm run build` |
| Publish directory | `dist` |

Environment variables (Site configuration -> Environment variables):

| Key | Value |
|---|---|
| `VITE_API_URL` | Render URL **without** `/api` and without trailing slash, e.g. `https://quadguard-sry3.onrender.com` |
| `NODE_VERSION` | `22` |

`VITE_API_URL` is baked in at build time: after changing it, use **Deploys -> Trigger deploy -> Clear cache and deploy**.
`public/_redirects` (`/*  /index.html  200`) makes page reloads on `/alerts`, `/progress` etc. work.
The frontend holds no AWS credentials; it only talks to the Render backend with the login token.

---

## 4. Connect and check

1. Set `FRONTEND_ORIGIN` on Render to the exact Netlify URL and redeploy the backend.
2. Open the Netlify URL, log in as `engineer`, choose a run in the header (e.g. `full-01`).
3. Overview shows progress per task vs plan, alerts and flags. Inspections, Progress, Alerts and Reports load.
4. Acknowledge one alert, then log in as `pm`: status is shown, no buttons. Download the PDF.

Troubleshooting:
- Login page says "Cannot reach the QuadGuard API": wrong `VITE_API_URL`, the backend is asleep, or a CORS
  mismatch (`FRONTEND_ORIGIN` must match the Netlify URL exactly, `https://`, no trailing slash).
- Backend logs `AccessDeniedException`: wrong keys, or policy not attached to `quadguard-render-api`.
- Backend does not start: read the Render log. It names the missing `JWT_SECRET` or a bad `USERS_JSON`.
- Run list is empty: wrong `TABLE_NAME`/`AWS_REGION`, or no robot run has been processed yet.

## Local development

```powershell
cd backend
copy .env.example .env      # fill JWT_SECRET and USERS_JSON; DATA_SOURCE=fixture needs no AWS
npm install
npm test
npm run dev
```

```powershell
copy .env.example .env.local   # VITE_API_URL=http://localhost:5000
npm install
npm run dev
```

Regenerate the fixture from the real processing code: `py sender\make_dashboard_fixture.py` (from `C:\QuadGuard`).

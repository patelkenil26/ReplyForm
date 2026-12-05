# ☕ ReplyForm

A Typeform-style form builder: create forms, share or embed them, collect responses and analyse them.
Built as a type-safe Turborepo monorepo with Next.js, Express, tRPC, Drizzle and PostgreSQL.

|                   | URL                                    |
| ----------------- | -------------------------------------- |
| Web app           | https://replyform.kenilpatel.in        |
| API               | https://api.kenilpatel.in              |
| API docs (Scalar) | https://api.kenilpatel.in/docs         |
| OpenAPI JSON      | https://api.kenilpatel.in/openapi.json |

---

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [ChaiAuth setup](#chaiauth-setup)
- [Scripts](#scripts)
- [Database](#database)
- [API](#api)
- [Embedding a form](#embedding-a-form)
- [Security](#security)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Roadmap](#roadmap)

---

## Features

**Form builder**

- Drag-and-drop builder with 14 field types: short text, long text, number, email, phone, URL, date, time, yes/no, password, dropdown, single choice, checkboxes and rating
- Label, placeholder, description, required toggle and custom options per field
- Live preview with desktop, tablet and mobile viewports (`Ctrl/Cmd + P`)
- 8 theme presets plus custom background, text and accent colours
- Optional welcome screen, custom submit button text, custom thank-you page and auto-redirect

**Sharing and access control**

- Publish / unpublish, `PUBLIC` or `UNLISTED` visibility
- Custom slugs (`/form/my-event`) and downloadable QR codes
- Password protection, expiry date and response limit
- Inline, auto-resize, popup and floating-button embeds
- Toggle to hide the "Powered by ReplyForm" badge

**Responses and analytics**

- Search, date range filter and pagination
- Views, responses, completion rate, timeline and rating charts
- CSV and JSON export
- UTM, referrer and hidden URL parameter capture per response

**Workspace**

- Dashboard with metrics, activity feed and onboarding
- Templates gallery and public explore page
- Duplicate, archive and delete forms
- Global command palette (`Ctrl/Cmd + K`)

**Platform**

- Sign in and sign up with ChaiAuth (OpenID Connect)
- Login events recorded with device and approximate location, as reported by ChaiAuth
- Rate limiting and honeypot spam protection
- Discord alerts for server errors, browser crashes and user issue reports
- Auto-generated OpenAPI docs

---

## Tech stack

| Layer                  | Technology                                                                                                                        |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Monorepo               | Turborepo, pnpm workspaces                                                                                                        |
| Frontend               | Next.js 16 (App Router), React 19, Tailwind CSS 4, Radix UI, TanStack Query and Table, React Hook Form, Recharts, dnd-kit, Motion |
| Backend                | Node.js, Express 5, tRPC 11, trpc-to-openapi, Scalar                                                                              |
| Database               | PostgreSQL 15, Drizzle ORM                                                                                                        |
| Auth                   | ChaiAuth (OIDC, Authorization Code + PKCE), `jose`, JWT session cookie                                                            |
| Validation and logging | Zod 4, Winston                                                                                                                    |
| Infrastructure         | Docker, Docker Compose, Caddy (automatic HTTPS), GitHub Actions, Docker Hub, Oracle Cloud VM                                      |

---

## Architecture

```
Browser
   │
   ▼
Caddy (80/443, TLS)
   ├── replyform.kenilpatel.in ──► web  (Next.js, :3000)
   └── api.kenilpatel.in      ──► api  (Express + tRPC, :8000)
                                   │
                                   ▼
                      @repo/trpc ─► @repo/services ─► @repo/database ─► PostgreSQL
```

- **`@repo/trpc`** defines routers, input/output schemas and auth middleware.
- **`@repo/services`** holds the business logic and domain errors.
- **`@repo/database`** holds the Drizzle models and migrations.
- The web app imports the router type from `@repo/trpc`, so API types flow end to end.

---

## Project structure

```
.
├── apps/
│   ├── api/                  # Express server: tRPC, REST (OpenAPI), ChaiAuth, rate limiting
│   └── web/                  # Next.js app
│       ├── app/
│       │   ├── (marketing)/  # Landing, features, pricing, templates, integrations, legal
│       │   ├── (auth)/       # Login, signup, password and email pages
│       │   ├── (dashboard)/  # Dashboard, forms, builder, submissions, explore, settings
│       │   └── form/         # Public form page: /form/[form_id]
│       ├── components/       # Grouped by domain
│       ├── hooks/api/        # tRPC query and mutation hooks
│       ├── public/embed.js   # Embed SDK
│       └── seo/              # Metadata, JSON-LD, sitemap config
├── packages/
│   ├── database/             # Drizzle models, migrations, seed
│   ├── services/             # Business logic
│   ├── trpc/                 # Routers and tRPC client
│   ├── logger/               # Winston logger
│   ├── eslint-config/        # Shared ESLint config
│   └── typescript-config/    # Shared tsconfig
├── .github/workflows/deploy.yml
├── Caddyfile
├── Dockerfile.api
├── Dockerfile.web
├── docker-compose.yml        # Local PostgreSQL
└── docker-compose.prod.yml   # Production stack
```

---

## Getting started

### Prerequisites

- Node.js 20 (minimum 18)
- pnpm 9 (`npm install -g pnpm@9.0.0`)
- Docker Desktop, or your own PostgreSQL server
- A ChaiAuth application (see [ChaiAuth setup](#chaiauth-setup))

### 1. Clone and install

```bash
git clone https://github.com/patelkenil26/ReplyForm.git
cd ReplyForm
pnpm install
```

### 2. Start PostgreSQL

```bash
docker compose up -d
```

This starts PostgreSQL on `localhost:5432` with user `postgres`, password `postgres`, database `chaiform`.

### 3. Create the environment files

Create these files by hand. They are ignored by git.

`.env` (repository root) and `packages/database/.env`:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/chaiform
JWT_SECRET=replace-with-a-long-random-string
```

`apps/api/.env`:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/chaiform
JWT_SECRET=replace-with-a-long-random-string
PORT=8000
BASE_URL=http://localhost:8000
FRONTEND_URL=http://localhost:3001
CHAIAUTH_CLIENT_ID=your-client-id
CHAIAUTH_CLIENT_SECRET=your-client-secret
# Optional
DISCORD_WEBHOOK_URL=
```

`apps/web/.env`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/trpc
NEXT_PUBLIC_CHAIAUTH_CLIENT_ID=your-client-id
# Optional: Cloudflare Turnstile for the sign-up form
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
```

Generate a random secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

### 4. Run migrations

```bash
pnpm db:migrate
```

Optional demo data (sample forms and responses):

```bash
pnpm --filter @repo/database seed
```

### 5. Start development

```bash
pnpm dev
```

| Service        | URL                        |
| -------------- | -------------------------- |
| Web            | http://localhost:3001      |
| API            | http://localhost:8000      |
| API docs       | http://localhost:8000/docs |
| Drizzle Studio | port 4984                  |

---

## Environment variables

### API (`apps/api`)

| Variable                 | Required  | Description                                                                       |
| ------------------------ | --------- | --------------------------------------------------------------------------------- |
| `DATABASE_URL`           | Yes       | PostgreSQL connection string                                                      |
| `JWT_SECRET`             | Yes       | Signs session and sign-in flow tokens                                             |
| `BASE_URL`               | Yes       | Public URL of the API                                                             |
| `FRONTEND_URL`           | Yes       | Web app URL, used for CORS and redirects                                          |
| `PORT`                   | No        | Default `8000`                                                                    |
| `NODE_ENV`               | No        | `development` (default) or `production`                                           |
| `CHAIAUTH_CLIENT_ID`     | For login | ChaiAuth client ID                                                                |
| `CHAIAUTH_CLIENT_SECRET` | For login | ChaiAuth client secret                                                            |
| `CHAIAUTH_ISSUER`        | No        | Default `https://auth-api.kenilpatel.in`                                          |
| `CHAIAUTH_AUTHORIZE_URL` | No        | Default `https://chaiauth.kenilpatel.in/authorize`                                |
| `DISCORD_WEBHOOK_URL`    | No        | Channel webhook for alerts and issue reports                                      |
| `EXPOSE_RESET_TOKEN`     | No        | `true` returns password reset tokens in API responses. Never enable in production |
| `LOGGER_LEVEL`           | No        | `error`, `info` or `debug`                                                        |

### Web (`apps/web`)

`NEXT_PUBLIC_*` values are **baked in at build time**. Changing them requires a rebuild.

| Variable                         | Required  | Description                              |
| -------------------------------- | --------- | ---------------------------------------- |
| `NEXT_PUBLIC_API_URL`            | Yes       | API URL ending in `/trpc`                |
| `NEXT_PUBLIC_CHAIAUTH_CLIENT_ID` | For login | Same client ID as the API (public value) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | No        | Turnstile site key for sign-up           |
| `NEXT_PUBLIC_CHAIAUTH_API_URL`   | No        | Overrides the ChaiAuth API URL           |
| `NEXT_PUBLIC_CHAIAUTH_WEB_URL`   | No        | Overrides the ChaiAuth hosted pages URL  |

---

## ChaiAuth setup

Create an application in the ChaiAuth developer console. Use a separate one for each environment.

| Field                      | Local                                          | Production                                         |
| -------------------------- | ---------------------------------------------- | -------------------------------------------------- |
| Homepage / Application URL | `http://localhost:3001`                        | `https://replyform.kenilpatel.in`                  |
| Redirect URI               | `http://localhost:8000/auth/chaiauth/callback` | `https://api.kenilpatel.in/auth/chaiauth/callback` |

- The redirect URI must be `<BASE_URL>/auth/chaiauth/callback`, matched exactly.
- Embedded sign-in calls are accepted only from the application URL.
- Scopes used: `openid profile email login_context`.
- The client secret belongs only to the API. Never commit it or put it in a `NEXT_PUBLIC_*` variable.

### Sign-in flow

1. The web form requests `GET /auth/chaiauth/start`.
2. The API creates `state`, `nonce` and a PKCE verifier, and stores them in a signed httpOnly cookie.
3. The browser posts the credentials directly to ChaiAuth.
4. ChaiAuth returns a code and the browser goes to `/auth/chaiauth/callback`.
5. The API exchanges the code, verifies the ID token and sets the `authentication-token` cookie.

`GET /auth/chaiauth/login` is the alternative redirect flow using ChaiAuth's hosted page.

---

## Scripts

Run from the repository root.

| Command                             | What it does                          |
| ----------------------------------- | ------------------------------------- |
| `pnpm dev`                          | Start all apps in watch mode          |
| `pnpm build`                        | Build all apps                        |
| `pnpm lint`                         | Lint                                  |
| `pnpm check-types`                  | TypeScript check across the monorepo  |
| `pnpm format`                       | Prettier                              |
| `pnpm db:generate`                  | Create a migration from model changes |
| `pnpm db:migrate`                   | Apply migrations                      |
| `pnpm --filter @repo/database seed` | Insert demo data                      |
| `pnpm --filter web dev`             | Start only the web app                |
| `pnpm --filter @repo/api dev`       | Start only the API                    |

**Git hooks (Husky):** `pre-commit` runs lint-staged (Prettier). `pre-push` runs the type check and a production build.

---

## Database

| Table              | Contents                                                                      |
| ------------------ | ----------------------------------------------------------------------------- |
| `users`            | Accounts                                                                      |
| `forms`            | Form settings, visibility, slug, password, limits, theme, screens, view count |
| `form_fields`      | Fields of each form, ordered by `index`                                       |
| `form_submissions` | Answers (JSON) and source metadata (JSON)                                     |
| `login_events`     | Sign-in method, device, IP and approximate location                           |

To change the schema:

1. Edit the models in `packages/database/models/`.
2. Run `pnpm db:generate`.
3. Review the SQL in `packages/database/drizzle/`.
4. Run `pnpm db:migrate`.

---

## API

Every procedure is available through tRPC at `/trpc`, and as REST under `/api`. See `/docs` for paths and schemas.

| Router           | Procedures                                                                                                             | Access           |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------- | ---------------- |
| `auth`           | `createUserWithEmailAndPassword`, `signInUserWithEmailAndPassword`, `signOut`, `requestPasswordReset`, `resetPassword` | Public           |
| `auth`           | `getLoggedInUserInfo`                                                                                                  | Signed in        |
| `form`           | `listPublicForms`, `recordView`                                                                                        | Public           |
| `form`           | `getForm`                                                                                                              | Optional sign-in |
| `form`           | `createForm`, `listForms`, `updateFormVisibility`, `updateFormSettings`, `useTemplate`, `cloneForm`, `archiveForm`     | Signed in        |
| `formField`      | `getFields`, `createField`, `updateField`, `deleteField`, `syncFormFields`                                             | Signed in        |
| `formSubmission` | `submitForm`                                                                                                           | Public           |
| `formSubmission` | `getFormSubmissions`, `getUserWorkspaceStats`                                                                          | Signed in        |
| `support`        | `reportIssue`, `reportClientError`                                                                                     | Optional sign-in |

### Other endpoints

| Endpoint                      | Purpose                                   |
| ----------------------------- | ----------------------------------------- |
| `GET /health`                 | Health check                              |
| `GET /docs`                   | Interactive API reference                 |
| `GET /openapi.json`           | OpenAPI document                          |
| `GET /auth/chaiauth/*`        | Sign-in                                   |
| `GET /forms/:idOrSlug/schema` | Public form schema (open CORS, 30s cache) |

The schema endpoint lets you build your own UI for a published form. Unpublished, archived and password-protected forms are not exposed.

```bash
curl https://api.kenilpatel.in/forms/your-form-slug/schema
```

---

## Embedding a form

The share dialog in the app generates these snippets for you.

**Inline with automatic height**

```html
<iframe src="https://replyform.kenilpatel.in/form/YOUR_FORM" width="100%" style="border:0"></iframe>
<script src="https://replyform.kenilpatel.in/embed.js"></script>
```

**Popup**

```html
<button data-replyform-popup="https://replyform.kenilpatel.in/form/YOUR_FORM">Open form</button>
<script src="https://replyform.kenilpatel.in/embed.js"></script>
```

**Floating button**

```html
<script
  src="https://replyform.kenilpatel.in/embed.js"
  data-replyform-float="https://replyform.kenilpatel.in/form/YOUR_FORM"
></script>
```

**JavaScript API:** `ReplyForm.open(url)` and `ReplyForm.close()`.

---

## Security

- Session stored in an httpOnly cookie
- PKCE, state, nonce and ID token signature verification for sign-in
- Server errors are masked from clients (no stack traces or SQL)
- Credentialed CORS limited to known origins
- Rate limits per IP: 10 submissions per minute, 5 issue reports per minute
- Honeypot field against bots
- Only form pages may be framed by other sites

The rate limiter is in memory, so running several API instances needs a shared store such as Redis.

---

## Deployment

Production runs four containers from `docker-compose.prod.yml`: `postgresdb`, `api`, `web` and `caddy`.

### CI/CD

A push to `main` or `feat/dashboard-fixes` runs `.github/workflows/deploy.yml`:

1. Install, type check and build.
2. Detect what changed, then build and push only the affected Docker images.
3. SSH into the server, pull the code and images, restart containers and run migrations.

The workflow can also be started manually, with a `force_all` option to rebuild everything.

### GitHub configuration

| Name                 | Type                       |
| -------------------- | -------------------------- |
| `DOCKERHUB_USERNAME` | Variable                   |
| `SERVER_IP`          | Variable                   |
| `DOCKERHUB_TOKEN`    | Secret                     |
| `SSH_PRIVATE_KEY`    | Secret (raw PEM or base64) |

### Server setup

1. Install Docker and the Compose plugin.
2. Point both domains to the server and open ports 80 and 443.
3. Create `.env` next to `docker-compose.prod.yml` (the workflow clones to `/home/ubuntu/ChaiForm`):

```env
CHAIAUTH_CLIENT_SECRET=your-production-client-secret
DISCORD_WEBHOOK_URL=
```

4. Deploy by pushing, or manually:

```bash
docker compose -f docker-compose.prod.yml pull
docker compose -f docker-compose.prod.yml up -d
docker compose -f docker-compose.prod.yml exec -T api pnpm --filter=@repo/database db:migrate
```

If you deploy under your own domains, update `Caddyfile`, `docker-compose.prod.yml`, the build args in the workflow and the allowed origins in `apps/api/src/server.ts`. Use your own database password and `JWT_SECRET`.

---

## Troubleshooting

| Problem                                                | Fix                                                                                                                         |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `/login?error=chaiauth_not_configured`                 | The API is missing `CHAIAUTH_CLIENT_ID` or `CHAIAUTH_CLIENT_SECRET`. Check with `docker exec trpc-api printenv` and restart |
| "Set NEXT_PUBLIC_CHAIAUTH_CLIENT_ID" on the login page | Set the variable and **rebuild** the web app                                                                                |
| `redirect_uri` mismatch                                | The console redirect URI must equal `<BASE_URL>/auth/chaiauth/callback`                                                     |
| `chaiauth_token_exchange_failed`                       | Check the client secret, then `docker logs trpc-api --tail 50`                                                              |
| `chaiauth_expired`                                     | The sign-in attempt lasts 10 minutes. Try again                                                                             |
| CORS errors                                            | `FRONTEND_URL` must match the web app origin                                                                                |
| API fails at startup                                   | A required environment variable is missing; the log names it                                                                |
| Database connection refused                            | Run `docker compose up -d` and check `DATABASE_URL`                                                                         |

---

## Roadmap

Planned and not yet built:

- Conditional logic between questions
- One-question-at-a-time mode
- Email notifications
- Webhooks and third-party integrations
- Payments and plan gating (the pricing page is informational today)
- Custom domains and team workspaces
- Headless React SDK

Full status: [FEATURES_STATUS.md](./FEATURES_STATUS.md)

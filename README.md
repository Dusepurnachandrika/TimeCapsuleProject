# TimeCapsule — Messages to Your Future Self

> A message today. A memory tomorrow.

**TimeCapsule** is a full-stack digital memory vault where you write personal letters to your future self, seal them with a future unlock date, and revisit them once the server clock reaches that moment.

---

## Overview & Purpose

TimeCapsule pairs a calm, atmospheric memory-vault interface with server-enforced time locking. Messages are stored privately per user in PostgreSQL and remain withheld inside the database until `unlock_at <= NOW()`.

### Key Features

- **Landing Experience**: Dark navy and deep purple glassmorphic design with custom capsule and wax-sealed envelope artwork, *How It Works*, and six keepsake themes.
- **Create a Time Capsule**: Title, message (with character limits and prompts), category selection (`Personal Growth`, `Career`, `Dreams`, `Relationships`, `Memories`, `Other`), future unlock date & time picker with quick presets (`+1 Month`, `+6 Months`, `+1 Year`, `+5 Years`), inline validation, live side preview, and full seal preview.
- **My Capsules Dashboard**: Live **Total / Locked / Unlocked** counters, **All / Locked / Unlocked** filter tabs, friendly empty states, per-second server-synced countdowns, and loading/error/retry states.
- **Server-Authoritative Unlocking**: PostgreSQL `NOW()` decides when a capsule unlocks; locked messages are masked inside SQL (`CASE WHEN unlock_at <= NOW() THEN message ELSE NULL END`) so plaintext never leaves the database early.
- **Timezone & DST Safety**: Timestamps are stored as UTC `timestamptz` and converted to the viewer's local timezone with timezone abbreviations (`Intl.DateTimeFormat`).
- **Immutability & Deletion**: Sealed capsules cannot be modified (`PUT`/`PATCH` return `405`). Owners can permanently delete capsules via an in-page confirmation dialog.
- **Tab Resume & Reveal**: Returning to an inactive tab refreshes countdowns without unnecessary polling, and newly unlocked capsules open with a smooth reveal animation respecting `prefers-reduced-motion`.

---

## Technology Stack & Architecture

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 8, TypeScript, Tailwind CSS v4, Lucide Icons |
| Backend | Node.js, Express 4 (`server.ts`, run via `tsx`) |
| Database & ORM | PostgreSQL (`timestamptz`, UUID PKs), Drizzle ORM (`drizzle-orm/node-postgres`), `pg` |
| Authentication | Firebase Authentication (Google Sign-In) + Firebase Admin SDK ID token verification |

### Project Structure

```text
├── server.ts                      # Express server, REST APIs, Vite dev middleware / static prod serving
├── firebase-applet-config.json    # Public Firebase Web client config (no private keys)
├── .env.example                   # Safe environment variable placeholders
├── src/
│   ├── App.tsx                    # Root view switcher, Firebase auth state, server-synced clock
│   ├── index.css                  # Tailwind v4 theme tokens, glassmorphism, animations
│   ├── types/capsule.ts           # Shared TypeScript types and category metadata
│   ├── db/
│   │   ├── schema.ts              # Drizzle PostgreSQL schema (users, capsules)
│   │   ├── drizzle.config.ts      # Drizzle Kit configuration (SQL_ADMIN_*)
│   │   ├── index.ts               # Lazy pg.Pool using SQL_* variables
│   │   └── capsules.ts            # Ownership-scoped queries with SQL-level lock masking
│   ├── lib/
│   │   ├── firebase.ts            # Client Firebase Auth SDK & authFetch helper
│   │   └── firebase-admin.ts      # Server Firebase Admin verifier
│   ├── middleware/auth.ts         # requireAuth Bearer token verification middleware
│   ├── server/
│   │   ├── errors.ts              # HttpError class & centralized Express error handler
│   │   └── validation.ts          # Strict ISO-8601 timezone, UUID, null-byte & field validation
│   ├── utils/
│   │   ├── capsuleApi.ts          # Typed frontend API client
│   │   └── capsuleUtils.ts        # Validation, countdown, DST-safe UTC conversion & formatting
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   ├── LandingPage.tsx
│   │   ├── VaultImage.tsx
│   │   ├── AuthGateView.tsx
│   │   ├── CreateCapsuleView.tsx
│   │   ├── DashboardView.tsx
│   │   ├── CapsuleDetailModal.tsx
│   │   ├── DeleteConfirmModal.tsx
│   │   └── VaultPreviewViews.tsx  # Legacy Milestone 1 preview shell (unused; retained for review)
│   └── assets/images/             # Generated capsule & vault illustrations
```

---

## Authentication & Data Privacy

- **Multi-user isolation**: Every capsule row is owned by a specific authenticated user (`capsules.user_id -> users.id`).
- **Token verification**: Every `/api/capsules` endpoint requires a valid Firebase ID token in the `Authorization: Bearer <token>` header, verified server-side with `firebase-admin`. Tokens are fetched on demand and never stored in `localStorage`.
- **Server-controlled locking**: Unlock authorization relies strictly on PostgreSQL `NOW()`, never the browser clock. Sealed capsule plaintext is replaced with `NULL` directly inside the SQL query until unlocked.
- **No cross-user leakage**: Queries filter by both `capsules.id` and `users.id`. Requests for missing or another user's capsule return `404`.
- **Public config note**: `firebase-applet-config.json` holds only public Firebase Web client identifiers required by the SDK (no service-account private keys or database secrets). Database credentials live exclusively in server-side environment variables.

---

## Database Schema

### `users`
- `id` `serial PRIMARY KEY`
- `uid` `text NOT NULL UNIQUE` (Firebase Auth UID)
- `email` `text NOT NULL`
- `created_at` `timestamptz NOT NULL DEFAULT now()`

### `capsules`
- `id` `uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `user_id` `integer NOT NULL REFERENCES users(id) ON DELETE CASCADE`
- `title` `varchar(120) NOT NULL` (`CHECK length(trim(title)) > 0`)
- `message` `text NOT NULL` (`CHECK length(trim(message)) > 0`)
- `category` `varchar(40) NOT NULL` (`CHECK category IN ('Personal Growth', 'Career', 'Dreams', 'Relationships', 'Memories', 'Other')`)
- `created_at` `timestamptz NOT NULL DEFAULT now()`
- `unlock_at` `timestamptz NOT NULL`
- `status` `varchar(16) NOT NULL DEFAULT 'locked'` (`CHECK status IN ('locked', 'unlocked')`)
- Index: `capsules_user_created_idx (user_id, created_at)`

---

## REST API Overview

All `/api/capsules` endpoints require `Authorization: Bearer <firebaseIdToken>`. Responses include `serverTime` (PostgreSQL UTC ISO string) for countdown synchronization.

| Method | Endpoint | Purpose | Status Codes |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Basic server health check | `200` |
| `POST` | `/api/capsules` | Validate and seal a new future capsule | `201`, `400`, `401`, `413` |
| `GET` | `/api/capsules` | List caller's capsules (`?status=all\|locked\|unlocked`); locked messages are `null` | `200`, `400`, `401` |
| `GET` | `/api/capsules/:id` | Fetch single capsule detail; message returned only when unlocked | `200`, `400`, `401`, `404` |
| `PUT` / `PATCH` | `/api/capsules/:id` | Blocked — sealed capsules are immutable | `401`, `405` |
| `DELETE` | `/api/capsules/:id` | Permanently delete caller's capsule | `200`, `400`, `401`, `404` |

---

## Environment Configuration

Copy `.env.example` to `.env` for local development and provide your own values (never commit `.env`):

```dotenv
GEMINI_API_KEY="MY_GEMINI_API_KEY"
APP_URL="http://localhost:3000"

# Server-side PostgreSQL connection parameters (never prefix with VITE_)
SQL_HOST=
SQL_USER=
SQL_PASSWORD=
SQL_DB_NAME=

# Admin credentials used only by drizzle-kit schema push in development
SQL_ADMIN_USER=
SQL_ADMIN_PASSWORD=
```

### Firebase Setup
1. Create or open a Firebase project and enable **Google** under **Authentication → Sign-in method**.
2. Register a Web App and populate `firebase-applet-config.json` with its public client configuration (`projectId`, `appId`, `apiKey`, `authDomain`, `storageBucket`, `messagingSenderId`).
3. Add your local (`localhost`) and production hostnames under **Authentication → Settings → Authorized domains**.
4. Do **not** commit Firebase Admin service-account JSON private keys; signature verification in `src/lib/firebase-admin.ts` uses `projectId` directly.

### PostgreSQL Setup
1. Provision a PostgreSQL instance (such as Google Cloud SQL for PostgreSQL) and configure `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`, `SQL_ADMIN_USER`, and `SQL_ADMIN_PASSWORD`.
2. Push the schema with Drizzle Kit:
   ```bash
   npx drizzle-kit push --config=src/db/drizzle.config.ts --force
   ```

---

## Local Development & Build

```bash
# Install dependencies
npm install

# Run full-stack development server (Express + Vite on http://localhost:3000)
npm run dev

# TypeScript type-check
npm run lint

# Build production frontend bundle
npm run build

# Start production Express server serving dist/
NODE_ENV=production npm start
```

---

## Testing Results & Known Limitations

### Automated Checks Executed (Passed)
- **Production build** (`npm run build`): passed.
- **TypeScript check** (`tsc --noEmit`): passed with 0 errors.
- **Unit & validation tests** (`npx tsx`): passed (UUID normalization, status filter, null-byte rejection, empty/max-length/category checks, past / exact-now / +1s future dates, invalid timezone/rollover dates like Feb 30, DST-safe UTC conversion, SQL-injection-like plain-text handling, client clock-skew immunity, locked DTO masking).
- **Live PostgreSQL integration tests** (`npx tsx`): passed (`NOW()` UTC clock, SQL-level locked masking, cross-user isolation, unlock transition + persisted status sync, delete & cleanup).
- **HTTP API smoke checks**: `11/11` passed (`200` health, `401` on unauthenticated & fake Bearer tokens, `400` malformed JSON, `413` >64 KB payload, `404` unknown route, `200 image/jpeg` on all 3 assets).
- **Dependency audit** (`bun audit`): 0 high/critical vulnerabilities; 1 moderate transitive advisory in `drizzle-kit`'s bundled `esbuild` dev tool (dev-only).

### Outstanding Verification & Limitations
- **Browser E2E & responsive manual verification**: Automated Playwright/Chromium tests were not run because Playwright/Chromium are not available in the development container and Google Sign-In requires manual user interaction. Full browser walkthrough (sign-in, create, refresh persistence, locked hiding, filter, delete, sign-out) across desktop, tablet, and mobile viewports remains pending.
- **Cleanup note**: `src/components/VaultPreviewViews.tsx` is an unused Milestone 1 shell retained on disk without modification.
- **Deployment**: Production deployment is intentionally deferred to Milestone 7.

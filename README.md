# modify-admin

Staff back office for **MODIFIED**. Next.js 14 + TypeScript. It talks to `../backend`.

## Run locally

Start the API first (see `../backend/README.md`), then create your account there:

```bash
cd ../backend
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='at-least-12-characters' ADMIN_NAME='Your Name' npm run admin:create
```

Then in this folder:

```bash
cp .env.example .env.local
npm install
npm run dev        # http://localhost:3200
```

## What it does

- Sign in / sign out
- Dashboard: enquiry counts, recent leads
- Enquiries: search, filter, status, assignment, notes, CSV export
- Vehicles, products, paints: edit prices and publish status (admin role only)

## How sign-in works

The browser never sees the API tokens. This app keeps them in httpOnly, SameSite=Strict cookies and
forwards requests to the API from its own server, refreshing the 15-minute access token as needed.

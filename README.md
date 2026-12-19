# Creators.app

A creator booking workspace based on the supplied 87-page technical assignment. The repository includes a responsive public landing view, email account flow, booking dashboard, and availability and pricing editor.

## Stack

Next.js 15 App Router, React 19, TypeScript, Tailwind CSS 4, PostgreSQL, Prisma, Zod, Vitest and Playwright.

## Features

- Email/password signup and login with hashed passwords, expiring email verification codes and secure server sessions.
- Creator profile editing and username availability.
- Booking dashboard with details and protected accept/decline/cancel endpoints.
- Persistent weekly availability, unavailable dates, booking rules and call prices.
- Responsive layouts and labeled preview data at /?preview=1.

OAuth, object storage, payments/refunds and live calls require external provider credentials and integration. CI mocks Nodemailer; it never sends real email. Preview interactions are not production persistence.

## Local setup

1. Install Node.js 22+ and PostgreSQL.
2. Copy .env.example to .env and set the values below.
3. Run npm install.
4. Run npm run db:deploy (or npm run db:migrate during schema development).
5. Run npm run dev.

Required environment: DATABASE_URL, AUTH_SECRET (minimum 32 chars), APP_URL, SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS and EMAIL_FROM. Email is sent from a Gmail account over SMTP using a Google App Password. Never commit .env or share the App Password.

## Commands

npm run typecheck, npm run lint, npm test, npm run test:e2e and npm run build.

## Database and deployment

See docs/ARCHITECTURE.md, docs/DEPLOYMENT.md and docs/TESTING.md. Use Neon for managed PostgreSQL and configure Vercel environment variables before deployment. GitHub Actions checks pull requests.

## Known limitations

Several alternate states in the design reference remain outstanding. See work/screen-checklist.md. Phone authentication, photo storage/cropping, website customization, OAuth, payments/refunds and live calls remain incomplete or disabled pending provider integration.

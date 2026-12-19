# Testing

Run npm run typecheck, npm run lint, npm test, npx prisma validate, npm run build and npm run test:e2e. Playwright starts a local server and exercises the preview dashboard, booking action presentation, availability slot editing, copy dialog and mobile navigation.

Browser checks use explicitly labeled preview data. Database-backed authentication and booking journeys require configured PostgreSQL and Gmail SMTP and are not covered by preview E2E. SMTP unit tests mock Nodemailer so CI never sends real email. GitHub Actions runs schema validation, type checking, lint, Vitest, production build and Playwright for pull requests.

# Architecture

Next.js 15 App Router with React 19 and strict TypeScript. Server route handlers validate requests with Zod, authenticate users through opaque random session cookies, and access PostgreSQL through Prisma. Passwords use Node scrypt; verification and reset secrets are stored as keyed digests. Creator-owned queries are filtered on the server.

- src/app contains routes and API handlers
- src/components contains client workflow surfaces
- src/lib contains Prisma, session security, input validation and formatting
- prisma contains the schema and migrations
- tests contains unit and browser workflows

The preview route uses sample presentation data and never persists it. Production account workflows require a migrated PostgreSQL database and Gmail SMTP settings. Node.js route handlers use Nodemailer with STARTTLS for verification and password-reset mail; tests mock the transport. Payments/refunds, OAuth, profile object storage and live video are not configured.

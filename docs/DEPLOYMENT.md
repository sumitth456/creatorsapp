# Deployment

## Neon PostgreSQL

Create a Neon project in a region close to your users.

Configure two connection strings:

- `DATABASE_URL`: pooled connection (hostname contains `-pooler`) for Next.js/Vercel application queries.
- `DIRECT_URL`: direct connection (hostname does not contain `-pooler`) for Prisma migrations.

Keep `sslmode=require` in both URLs. Never commit connection strings or paste credentials into chat.

## Vercel

Import `sumitth456/creatorsapp` as a Next.js project with root directory `./`.

Set these environment variables for the Production environment:

- `DATABASE_URL`: Neon pooled connection string.
- `DIRECT_URL`: Neon direct connection string.
- `AUTH_SECRET`: randomly generated secret of at least 32 characters.
- `APP_URL`: the deployed Vercel origin, for example `https://your-project.vercel.app`.
- `SMTP_HOST`: `smtp.gmail.com`.
- `SMTP_PORT`: `587`.
- `SMTP_SECURE`: `false` (the server requires STARTTLS).
- `SMTP_USER`: the full Gmail address used to send mail.
- `SMTP_PASS`: a Google App Password stored as a Vercel Secret. Never commit or share it.
- `EMAIL_FROM`: `Creators.app <your-full-gmail-address@gmail.com>`.

The verification and password-reset routes use Node.js runtime and Nodemailer over Gmail SMTP. Production mail requires a Gmail account with 2-Step Verification and a current App Password. Do not use the regular Google account password. Tests mock Nodemailer and never send messages.

Set Vercel's Build Command to `npm run vercel-build`. The build command runs `prisma migrate deploy` only for Production deployments, then runs the normal build. Preview deployments never run migrations. Do not assign production database credentials to Preview; use a separate Neon branch/database if Preview needs persistent data. If safe Preview credentials are unavailable, omit database credentials from Preview and keep preview-only flows clearly non-persistent.

Do not expose migration credentials to browser code or commit them to Git. Configure `APP_URL` to the actual deployed origin. OAuth buttons remain disabled until real provider credentials and callbacks exist. Payments/refunds and live calls are not enabled; configure provider webhooks and reconciliation before accepting real payments.

## Production deployment gate

Before the first production deployment, confirm in Neon that any previously exposed database password has been rotated. Update the Production `DATABASE_URL` and `DIRECT_URL` in Vercel without copying either value into logs, source control, or chat. Confirm that Preview has no access to those Production secrets. Only then run production migrations and deploy.

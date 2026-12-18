# Deployment

## Neon PostgreSQL

Create a Neon project in a region close to your users.

Configure two connection strings:

- `DATABASE_URL`: pooled connection (hostname contains `-pooler`) for Next.js/Vercel application queries.
- `DIRECT_URL`: direct connection (hostname does not contain `-pooler`) for Prisma migrations.

Keep `sslmode=require` in both URLs. Never commit connection strings or paste credentials into chat.

## Vercel

Import `sumitth456/creatorsapp` as a Next.js project with root directory `./`.

Set these environment variables in the Vercel environments where the app will run:

- `DATABASE_URL`: Neon pooled connection string.
- `DIRECT_URL`: Neon direct connection string.
- `AUTH_SECRET`: randomly generated secret of at least 32 characters.
- `APP_URL`: the deployed Vercel origin, for example `https://your-project.vercel.app`.
- `RESEND_API_KEY`: Resend API key for email delivery.
- `EMAIL_FROM`: verified sender identity permitted by Resend.

After the variables are configured, apply the checked-in migrations using `npm run db:deploy` from a controlled deployment step with both database variables available. Do not expose migration credentials to browser code or commit them to Git.

OAuth buttons remain disabled until real provider credentials and callbacks exist. Payments/refunds and live calls are not enabled; configure provider webhooks and reconciliation before accepting real payments.

# Deployment

## Neon

Create a PostgreSQL database in Neon and use its connection string as DATABASE_URL (include sslmode=require). Run npm run db:deploy during deployment before routing production traffic.

## Vercel

Import the public GitHub repository into the account-owned Vercel workspace. Set DATABASE_URL, AUTH_SECRET (32+ random characters), APP_URL, RESEND_API_KEY and EMAIL_FROM in Vercel Production and Preview environments. Apply migrations in a protected deployment step. This repository has not been linked to Vercel or Neon from this workspace, so no deployment or live database is claimed.

OAuth buttons remain disabled until real provider credentials and callbacks exist. Payments/refunds and live calls are not enabled; configure provider webhooks and reconciliation before accepting real payments.

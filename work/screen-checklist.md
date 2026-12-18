# Screen implementation and verification checklist

Reference: Assignment.pdf, 87-page Figma export. Repeated states are grouped by workflow. Page-level visual comparison remains outstanding and status should not be interpreted as pixel-verified.

| Pages | Screen/state | Implementation | Verification |
|---|---|---|---|
| 1–8 | Landing, signup/login entry | Landing and email auth UI | Preview E2E |
| 9–18 | Email/phone auth, OTP, password/reset | Email signup/login, email OTP/resend, reset API/UI | Resend credentials needed; phone flow incomplete |
| 19–30 | Creator profile setup | Basic profile fields and username availability endpoint | Upload/crop/suggestions incomplete |
| 31–39 | Creator intro/site customization | Not implemented | Pending |
| 40–50 | Booking dashboard, details, accept/decline/refund | Dashboard, detail drawer, booking state APIs; provider actions labeled | Preview E2E; payment provider unavailable |
| 51–70 | Weekly hours, slots, copy, pricing, unavailable calendar, unsaved changes | Editor and persistence APIs for schedule, prices and dates | Preview E2E; database E2E pending |
| 71–87 | Notifications, calls, cancellation and alternate states | Upcoming list/action notices; call UI not integrated | Partial; provider integrations pending |

## Verification notes

- Query parameter preview=1 uses local sample data only and is disabled in production.
- Real account flows require PostgreSQL and Resend configuration.
- Refunds and live calling require payment/calling integrations.
- Full page-by-page visual verification is not yet complete.

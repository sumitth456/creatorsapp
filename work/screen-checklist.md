# Screen implementation and verification checklist

Reference: `Assignment.pdf` (87-page Figma export). This map follows the labels and states visible in the source PDF. A grouped range is a navigation aid, not evidence of pixel-level verification.

## Page map and status

| PDF pages | Screens and states in the reference | Current implementation | Follow-up / verification |
|---|---|---|---|
| 1 | Public landing page | Responsive landing structure exists; it is not yet visually matched to the placeholder reference | Compare layout, copy, navigation and responsive states against page 1 |
| 2–6 | Email sign-in entry, returning-user password, login | Email/password UI and login API exist | Verify all alternate states with a configured database |
| 7–10 | Creator profile setup, username, crop photo, replace photo | Basic profile fields and username check exist; photo input is local-only | [Issue #4: persistent photo upload and crop](https://github.com/sumitth456/creatorsapp/issues/4) |
| 11 | Creator website preview and appearance customization (color and font options) | Not implemented as a functional customization flow | [Issue #2: website introduction/customization](https://github.com/sumitth456/creatorsapp/issues/2) |
| 12–15 | Create account password; reset-link sent and reset-link request states | Email password flow and reset API/UI exist | Test with PostgreSQL and Resend; verify expired/invalid reset links |
| 16–19 | Mobile number entry and six-digit verification | Not implemented | [Issue #3: phone authentication and OTP](https://github.com/sumitth456/creatorsapp/issues/3) |
| 20–27 | Required photo, file-too-large and upload-failed states; weak password, incorrect password, incorrect OTP, taken username and invalid email | Some email/password and username validation exists; photo and phone-related error states are incomplete | Issues [#3](https://github.com/sumitth456/creatorsapp/issues/3) and [#4](https://github.com/sumitth456/creatorsapp/issues/4) |
| 28–31 | First-time user landing; availability setup CTA; saving and saved states | Booking dashboard and availability editor exist | Compare exact onboarding and save-state treatments against pages 28–31 |
| 32–38 | Upcoming calls and incoming requests; request details; decline/refund nudge; cancel all upcoming calls | Booking list, detail drawer and accept/decline/cancel API foundation exist; real refunds are not integrated | [Issue #5: notification/call states](https://github.com/sumitth456/creatorsapp/issues/5); payment provider needed for real refunds |
| 39–42 | Booking setup introduction; weekly availability/pricing; saving and saved feedback | Availability/pricing editor and persistence APIs exist | Database-backed verification and page-level visual comparison remain |
| 43–50 | Booking status, incoming requests, upcoming calls, lobby/join states and dashboard variations | Dashboard and booking actions exist; actual live-call lifecycle is not integrated | [Issue #5: notification/call states](https://github.com/sumitth456/creatorsapp/issues/5) |
| 51–58 | Declined/refunded status nudge; save feedback; booking history; request details drawer; decline explanation; dashboard and cancel-all state | Some dashboard and decision UI exists; refund status is not provider-backed | Verify every alternate state; no real refund is claimed |
| 59–62 | Upcoming-call and ongoing-call notification notes; decline/refund nudge; cancel-all UX notes | Notification/call overlays and full cancellation workflow are incomplete | [Issue #5: notification/call states](https://github.com/sumitth456/creatorsapp/issues/5) |
| 63–67 | Add hours; copy availability/hours; copy to days; unsaved changes; unsaved changes while switching tabs | Weekly slots, copy controls and unsaved-change protections are partly implemented | Exercise each interaction with persistence and browser tests |
| 68–69 | Upcoming-call notification and join-ongoing-call notification on any page | Not integrated across the application | [Issue #5: notification/call states](https://github.com/sumitth456/creatorsapp/issues/5) |
| 70–77 | Availability editor states, added time slots, copy/paste availability, availability/pricing tabs and unsaved-change modal | Core editor, pricing tab and state guards exist | Compare all variations and persist each state against PostgreSQL |
| 78–84 | 10-minute call reminder; live-now notification; reminder timing and call-start notification rules | No real-time reminder/call provider integration | [Issue #5: notification/call states](https://github.com/sumitth456/creatorsapp/issues/5) |
| 85–87 | Add unavailable days, calendar selection, existing-booking conflict details and unavailable-day popup | Unavailable-day calendar/API foundation exists | Verify conflict messaging and persistence against real booking records |

## Test coverage and boundaries

- GitHub Actions run [50385588401](https://github.com/sumitth456/creatorsapp/actions/runs/50385588401) completed successfully on the merged `main` commit. It ran Prisma validation, TypeScript, ESLint, Vitest, production build and Playwright.
- The Playwright suite uses preview/sample data. Preview interactions are intentionally non-persistent.
- Authentication, bookings, availability and unavailable-day persistence still need integration tests against a dedicated PostgreSQL database. Track this in [Issue #6](https://github.com/sumitth456/creatorsapp/issues/6).
- Full desktop/mobile page-by-page visual comparison is still outstanding. Track this in [Issue #7](https://github.com/sumitth456/creatorsapp/issues/7).
- Email delivery requires Resend configuration. Phone OTP requires an SMS provider. Photo upload requires object storage. Real refunds require a payment provider. Live calls and timed call notifications require a calling/real-time provider.
- Do not mark a screen as visually verified until its rendered application state has been compared with the corresponding PDF page at a consistent viewport.

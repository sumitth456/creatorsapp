# Assignment PDF implementation matrix

Reference: `Assignment.pdf` (87 pages). Status is based on the local implementation in this branch, not the currently deployed production site.

Legend: Implemented = screen/flow exists in the app. Partial = present but not pixel-identical or blocked by a provider. Note = instruction slide, not a standalone product screen.

| Page | Screen / purpose | Status | Notes |
|---|---|---|---|
| 1 | Lo-fi public landing | Implemented | Copy, nav placeholders, Get Started / Learn More, image placeholder |
| 2 | Welcome modal, email entry | Implemented | Email-first flow, mobile toggle, Google/Apple shown disabled when unconfigured |
| 3 | Back chevron asset | Implemented | Used as auth back control |
| 4 | Email filled state | Implemented | Continue enabled after email entry |
| 5 | Returning user password | Implemented | Edit email, forgot password, Log In |
| 6 | Password filled | Implemented | Masked password field |
| 7 | Empty profile | Implemented | Photo required, names, username, creators.app/username |
| 8 | Filled profile | Implemented | Continue enabled when required fields exist |
| 9 | Crop photo modal | Implemented | Zoom, reposition, Cancel / Save Photo |
| 10 | Replace photo | Implemented | Replace Photo after save |
| 11 | Website preview and customization | Partial | Layout, colors, fonts, complete/skip exist. Preview uses placeholders instead of Figma photography |
| 12 | Create password | Implemented | 8+ letter/number/symbol rule |
| 13 | Create password filled | Implemented | Create Account |
| 14 | Reset link sent | Implemented | Check inbox, resend |
| 15 | Reset request | Implemented | Send Reset Link |
| 16 | Mobile number empty | Implemented | +91 placeholder, Send Code |
| 17 | Mobile number filled | Implemented | Send Code |
| 18 | Phone OTP empty | Implemented | Six boxes, resend timer |
| 19 | Phone OTP filled | Implemented | Verify |
| 20 | Photo required error | Implemented | “A profile photo is required” |
| 21 | File too large | Implemented | PNG/JPG under 5MB |
| 22 | Upload failed retry | Implemented | Cancel / Try Again |
| 23 | Weak password | Implemented | Exact PDF error copy |
| 24 | Incorrect password | Implemented | Exact PDF error copy |
| 25 | Incorrect OTP | Implemented | “That code didn't match. Try again.” |
| 26 | Username taken + suggestions | Implemented | Suggestions returned by profile API |
| 27 | Invalid email | Implemented | “Please enter a valid email address.” |
| 28 | Section label: first-time landing | Note | Maps to page 39 |
| 29 | Section label: availability CTA | Note | Maps to pages 39–40 |
| 30 | Section label: availability saving | Note | Save button shows Saving… |
| 31 | Section label: availability saved | Note | Saved nudge copy implemented |
| 32 | Upcoming calls and requests | Implemented | Bookings dashboard |
| 33 | Immediate call action | Implemented | Join / starts-in state |
| 34 | Upcoming call needing action | Implemented | Next-call card |
| 35 | Fan request side panel | Note | Implemented on page 48 |
| 36 | Fan request side panel | Note | Same drawer |
| 37 | Decline and refund | Partial | Decline works. Refund is not marked complete without a payment provider |
| 38 | Cancel all upcoming | Implemented | Confirmation + cancel-all API |
| 39 | First-time bookings onboarding | Implemented | Setup hero and hours CTA |
| 40 | Availability editor | Implemented | Weekly hours, unavailable days, rules, barter |
| 41 | Saving availability | Implemented | Saving… button state |
| 42 | Availability saved | Implemented | Saved nudge; existing bookings unchanged |
| 43 | Booking status note | Note | Status shown on dashboard/history |
| 44 | Requests + upcoming + next call | Implemented | Preview uses sample data locally |
| 45 | Live now / Join now | Implemented | Live styling; real call requires a provider |
| 46 | Simultaneous slot requests | Implemented | “1 other request for this time…” |
| 47 | Side panel note | Note | Drawer implemented |
| 48 | Request details drawer | Implemented | Call, when, payment honesty, message, Decline/Accept |
| 49 | Decline note | Note | Opens decline modal |
| 50 | Decline modal | Implemented | Reasons, optional message, booking-link checkbox copy |
| 51 | Decline nudge note | Note | Toast after decline |
| 52 | Save availability note | Note | Save flow implemented |
| 53 | Booking history note | Note | Past calls table implemented |
| 54 | Saved status nudge note | Note | Implemented |
| 55 | View details note | Note | Implemented |
| 56 | Decline explanation note | Note | Implemented |
| 57 | After decline dashboard | Partial | Request removed. Refund copy does not claim provider success |
| 58 | Cancel all button | Implemented | Red cancel-all control |
| 59 | 10-minute reminder note | Note | Overlay implemented |
| 60 | Late/live call note | Note | Live notification implemented |
| 61 | Refund nudge note | Note | Honest refund messaging |
| 62 | Cancel all note | Note | Implemented |
| 63 | Add hours note | Note | Add slot implemented |
| 64 | Copy hours note | Note | Copy implemented |
| 65 | Copy days note | Note | Copy dialog implemented |
| 66 | Unsaved changes note | Note | Leave modal implemented |
| 67 | Unsaved tab switch note | Note | Tab-switch modal implemented |
| 68 | Upcoming call notification any page | Implemented | Visible on home/bookings/availability |
| 69 | Ongoing call notification any page | Implemented | Live now / Join now |
| 70 | Add hours + time dropdown | Implemented | Slot add/remove/edit |
| 71 | Copy Monday hours | Implemented | Copy to selected days |
| 72 | Copy result | Implemented | Target days replaced |
| 73 | Hours copied state | Implemented | Local dirty state until save |
| 74 | Unsaved switch to Pricing | Implemented | Discard / Save / Stay |
| 75 | Pricing tab | Implemented | Video and voice prices |
| 76 | Pricing unsaved | Implemented | Same unsaved guard |
| 77 | Unsaved leave | Implemented | Discard / Save and leave / Keep editing |
| 78 | Home + 10 min reminder | Implemented | Greeting, Remind me in 5 min, Open lobby |
| 79 | Home + live now | Implemented | Dismiss / Join now |
| 80 | Unavailable days note | Note | Calendar flow implemented |
| 81 | Leave without saving note | Note | Implemented |
| 82 | Unavailable calendar | Implemented | Month nav, range, optional note |
| 83 | Reminder timing note | Note | UI uses 10-minute reminder from the notification screens; page 83 text also mentions 30 minutes |
| 84 | Call start notification note | Note | Implemented |
| 85 | Add unavailable days label | Note | Modal implemented |
| 86 | Calendar conflict warning | Implemented | Existing bookings stay booked |
| 87 | Unavailable popup note | Note | Implemented |

## Remaining visual differences

- Page 11 photography and Maya Chen media are placeholders, because the Figma export does not provide reusable production assets.
- Dashboard stats in preview use the PDF sample “1,000” figures; live accounts show real counts.
- Some PDF pages are green/black instruction slides rather than product UI.

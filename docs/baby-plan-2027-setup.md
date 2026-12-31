# Your 2027 Baby Plan: Make setup

The approved page source is `your-2027-baby-plan.html (FINAL v2, anonymous answers, 24 Dec 2026)`. Configure `BABY_PLAN_SIGNUP_URL` and `BABY_PLAN_ANON_URL` as Cloudflare Worker runtime variables. A local `.env` can also provide them for development. Run `node scripts/gen-baby-plan-approved.mjs` after changing local URLs. Production builds use same-origin `/api/baby-plan/*` routes when build-time variables are absent; the Worker forwards those requests using its runtime variables. The page sends `application/x-www-form-urlencoded` fields with the exact sheet column headers as field names.

## Sign-ups

The optional sign-up form sends seven separate fields to the sign-ups webhook: Date and time (IST), Name, Email (optional), WhatsApp number (optional), Agreed to receive new videos (yes), Page, and How they found it. Map each field to the corresponding column in the **Your 2027 Baby Plan: sign-ups** sheet. The email or WhatsApp number may be blank, but not both.

## Anonymous answers

The page sends the anonymous answers when every step in the selected quick or full plan has been marked done or not applicable. It also sends once per visit when a tab becomes hidden or the page is closed, provided at least one question or step has been answered or marked. The random anonymous ID is stored on that phone and reused for both sends and future visits. The anonymous request contains no name, email, or WhatsApp number. The user can turn off future anonymous sends with the **Don't save my answers** link. The date uses Asia/Kolkata and has no time.

Map the existing 15 fields as before. The two appended webhook fields are exactly `plan` (quick or full) and `questions_answered` (0 to 11). Map them to column P **Plan (quick or full)** and column Q **Questions answered (count)** in both the Add row and Update row paths. If Make does not show them, redetermine the webhook data structure using a test request.

In the anonymous Make scenario, search **Your 2027 Baby Plan: anonymous answers** for the incoming **Anonymous ID (random, not linked to a name)**. If a row exists, update that row. Otherwise, add a row. This also handles any earlier submissions from before the one-send change. Make must be actively listening: a 410 response means the scenario is off or a one-time listener has stopped. Select the actual worksheet tab in each Google Sheets module; do not leave a placeholder such as `Tab`.

To verify, run the scenarios, submit the local forms, and inspect each scenario's history and target sheet. A 200 `Accepted` webhook response confirms Make received the request, but does not confirm a row was written.

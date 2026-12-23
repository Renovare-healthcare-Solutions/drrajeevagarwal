# Your 2027 Baby Plan: remaining setup

The approved HTML is the source of truth. `scripts/gen-baby-plan-approved.mjs` copies its content, styles, script and head metadata into the React route without changing the approved wording, colours or schema. Only the two endpoint placeholders are configurable.

1. Deploy `scripts/baby-plan-signup.gs` as a Web app from the sign-up spreadsheet (execute as the owner; access: Anyone).
2. Deploy `scripts/baby-plan-anonymous.gs` the same way from the anonymous answers spreadsheet.
3. Set `BABY_PLAN_SIGNUP_URL` and `BABY_PLAN_ANON_URL` to the two `/macros/s/.../exec` URLs, then run `npm run build`. The generator substitutes these URLs only in the generated script; the approved source file stays untouched.
4. Test sign-up and anonymous consent with disposable data. Check that Sheet 1 receives the name and email, Sheet 2 receives no name or email, and marking another step updates the same anonymous row. Delete both test rows.
5. Obtain approval for `docs/baby-plan-2027-privacy-draft.md` before publishing that policy text. After deployment, request indexing and run Google's Rich Results Test on the live page.

Until the two URLs are configured, the local plan saves state on the device and its Google Sheets posts are intentionally skipped by the approved script.

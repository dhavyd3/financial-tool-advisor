# Leads dashboard (`/admin`)

A private, password-protected page where the (non-technical) client reads every
completed check and exports it to Excel / Google Sheets. It works with **either**
storage backend — the JSON file store or Supabase — because it reads through the
same repository layer as the rest of the app.

## Enable it

Set one environment variable:

```bash
WC_ADMIN_PASSWORD="a-long-random-passphrase"
```

- **No password set ⇒ the dashboard is disabled** (fails closed), so it can never
  be shipped wide open by accident.
- Give the password to the client. They open `/admin`, type it once, and stay
  signed in for 8 hours (an `httpOnly` cookie; the plaintext password is never
  stored — only a SHA-256 of it).
- Because it shows personal data, **serve the app over HTTPS in production**.

## What the client sees

- **Summary tiles + filter tabs**: `All`, `Leads`, `Declined`, `Pending` with live
  counts. Clicking one filters the table.
- **A readable table**: date, an outcome badge, contact details, score, zone, and
  every question shown with the **answer in words** (e.g. "3–6 months", not `s2`).
  Empty contact cells show "—".
- **Download CSV / Excel**: exports the current filter. Opens directly in Excel
  (UTF-8 BOM included) or Google Sheets, with one column per question.

## The two categories

`outcome` on each assessment is the single source of truth:

| Outcome    | Meaning                                            | Contact details |
| ---------- | -------------------------------------------------- | --------------- |
| `lead`     | Saw the score, asked to improve, left contact info | ✅ present       |
| `declined` | Saw the score, chose not to continue               | — none          |
| `pending`  | Finished the quiz, hasn't answered "improve?" yet  | — none          |

## Wiring the write path (assessment flow — separate task)

Today an assessment is created as `pending` when the quiz finishes. The
improve/contact step you build sets the final outcome. Two supported shapes:

1. **Save-then-update** (matches the "show score first" flow): keep the current
   `pending` create, then add a small repo method + endpoint to set
   `outcome = 'lead'` + contact (on "yes") or `outcome = 'declined'` (on "no").
2. **Single-save**: create the assessment only after the decision, passing
   `outcome` + contact to `createAssessment` (already supported — those fields are
   optional on `CreateAssessmentInput`).

Either way, remember the separate **contact consent** (`contact_consent_at`) — see
`privacy-compliance.md`.

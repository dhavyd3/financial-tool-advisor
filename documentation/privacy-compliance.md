# Privacy & compliance (Uganda Data Protection & Privacy Act, 2019)

This documents how the MVP meets the core obligations of the Uganda DPA 2019. It
is engineering documentation, not legal advice — have counsel review before a
production launch.

## What personal data is processed

- The user's **answers** to the 5 questions and the **score** computed from them.
- The **referral code** that sent the user (if they arrived via `/s/<code>`).
- **Contact details** — `full_name`, `phone`, `email` — but **only** for users who,
  after seeing their score, actively ask to improve and submit them (an
  `outcome = 'lead'` record). Users who **decline** are stored as `declined`
  with **no** contact details. No device identifiers are collected.

> Note: the contact fields exist in the schema and are surfaced by the leads
> dashboard, but they are populated by the improve/contact step of the assessment
> flow. Do not collect contact details without the separate contact-consent step
> described below.

## Lawful basis: explicit consent

- A **consent checkpoint** is shown **before any data is stored**
  (`ConsentGate`). The user must actively tick an opt-in; the **Start** button is
  disabled until they do.
- The opt-in text states what is stored and why, and links to the full privacy
  notice (`/privacy`).
- Nothing is persisted until the user completes the quiz **after** consenting.
  `/api/assess` rejects any submission without a `consentAt` timestamp, and stores
  that timestamp on the assessment (`consent_at`).

## Purpose limitation & data minimisation

- Data is used solely to generate/show the report and to attribute referrals.
- We collect no contact details or identifiers beyond what the assessment needs.

## Transparency

- `/privacy` explains what is collected, why, the consent basis, sharing
  behaviour, storage, retention, and the user's rights (access, correction,
  deletion).

## Sharing — honest by design

- Sharing uses the Web Share API, or per-platform deep links (WhatsApp, Telegram,
  Facebook, X) that open the platform with a **pre-filled message + link**.
- **The user always chooses the recipient.** We never auto-send messages and never
  access the device's contacts — a browser privacy boundary we respect and state
  in the UI. There are no form auto-submit hacks and no fake contact selection.

## Contact details: separate, explicit consent

- Storing the initial answers is consented at the `ConsentGate`. Collecting
  **contact details** is a further step and needs its **own** opt-in ("I agree to
  be contacted about improving my finances"), recorded as `contact_consent_at`,
  distinct from `consent_at`. Wire this into the improve/contact step before it
  captures any name, phone, or email.
- Purpose: the contact details exist solely so the operator can follow up with a
  user who asked for help. They are never sold or auto-messaged.

## The leads dashboard (`/admin`)

- A private, **password-protected** page (`WC_ADMIN_PASSWORD`) lets the operator/
  client read collected results, cleanly split into **leads** vs **declined**, and
  export a CSV. It exposes personal data, so:
  - It fails **closed**: with no `WC_ADMIN_PASSWORD` set, the dashboard is disabled.
  - The session cookie is `httpOnly` + `Secure` (in production) and stores only a
    hash of the password, compared in constant time.
  - Serve the app over **HTTPS** in production and keep the password confidential.
  - CSV cells are hardened against spreadsheet formula injection.

## Security & storage

- Secrets (`ANTHROPIC_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `WC_ADMIN_PASSWORD`)
  are server-only and never shipped to the client. The repository factory and the
  admin modules are guarded by `import "server-only"`.
- In local/demo mode data is stored as JSON files on the server running the app.
- In production (Supabase) data is stored in Postgres with **Row Level Security
  enabled**; only the server-side service-role client accesses it (see
  `data-model.md`).

## Data-subject rights

Under the Act, users may request access to, correction of, or deletion of their
data. Reports are addressed by an unguessable id/token. Operationally, deletion is
removing the `assessments`/`referrals` rows (or `.data` entries) for that id.

## Gaps to close before production

- Add a named data controller + contact channel for rights requests on `/privacy`.
- Add a retention policy + automated deletion job.
- If you later collect contact details or add accounts, revisit lawful basis,
  add per-user RLS policies, and register with the Personal Data Protection Office
  as required.

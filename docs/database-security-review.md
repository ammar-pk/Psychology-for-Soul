# Database security and workflow follow-up

This review is based on the committed schema in `drizzle/migrations/0000_centre_core_schema.sql`. The repository's `AGENTS.md` explicitly reserves database changes for Lovable, so the items below are recorded for the Lovable-managed schema workflow; no migration has been edited in this branch.

## Required before real client or clinical data

### 1. Separate internal client notes from client-visible records — high priority

The `client_records` table contains `admin_note`, while its SELECT policy allows a client to read their own `client_records` row. Row-level security filters rows, not individual columns: a client who can select that row can also select `admin_note`.

**Required change:** move internal staff notes into a separate staff-only table, or implement column-level privileges and a carefully scoped API that never returns `admin_note` to clients. Do not rely on hiding the field in the UI.

### 2. Restrict notification updates to read state

The `notifications` table grants authenticated users UPDATE and its policy checks only that `user_id = auth.uid()`. That permits a user to update their own notification title/body as well as `read_at`, even though the interface only intends to mark notifications read.

**Required change:** revoke broad UPDATE and expose only a safe `mark_notification_read` workflow, or grant column-level UPDATE on `read_at` only with an appropriate policy.

### 3. Scope Admin clinical-note access to the approved psychologist

The clinical-notes SELECT policy currently grants an Admin access to notes when an approved, unexpired request exists for the same `client_id`. It does not also match the request's `psychologist_id` to the note's `psychologist_id`.

**Required change:** require the approved request to match both `client_id` and `psychologist_id`, and retain the expiry check.

### 4. Client-to-psychologist assignment workflow

Add a database function that:
- is callable only by Admin/Operations;
- verifies the client account and active psychologist;
- atomically updates the client assignment and onboarding status;
- writes an audit event and sends notifications to the relevant parties;
- prevents accidental reassignment when a policy restriction applies.

The frontend intentionally does not update `client_records` directly.

### 5. Payment proof storage

Create a private Supabase Storage bucket for payment proofs. Enforce:
- client uploads only into a path scoped to their own user ID and payment ID;
- clients cannot read other clients' files;
- staff access is restricted to authorised payment-review roles;
- strict file size and MIME-type limits;
- no public bucket URLs; use short-lived signed URLs for authorised review.

Then connect the upload to `submit_payment_proof` and validate the supplied object path against the authenticated client and payment record.

### 6. Audit and notification delivery

Keep in-app notifications as the source of truth. Add a server-side delivery mechanism for email (and WhatsApp only if an approved provider is configured), with retries, delivery status, idempotency, and no clinical details in message bodies.

## Release gate

Do not enter real client or clinical data until the items above are addressed, the RLS policies and workflow functions are reviewed, backups/recovery are verified, and role-specific end-to-end tests pass.

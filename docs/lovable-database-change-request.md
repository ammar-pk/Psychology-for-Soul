# Lovable database change request

Use this as the implementation brief in the connected Lovable project. Make the changes through Lovable's database workflow, not by editing migration files manually in GitHub.

## Non-negotiable constraints

- Preserve existing table/function names where possible so the current application remains compatible.
- Do not expose service-role credentials in browser code.
- Keep row-level security enabled.
- Keep all workflow transitions atomic and server-side.
- Add regression tests or SQL verification for every policy/function change.
- Do not put clinical note content into notification or email bodies.
- Do not use real client data for testing.

## 1. Protect internal client notes

The current `client_records` table includes `admin_note`, but clients are allowed to SELECT their own row. Row-level security cannot hide one column.

Preferred fix: create a separate `client_internal_notes` table with a client_id, author_id, note, timestamps and strict Admin/Operations-only RLS. Migrate any existing `admin_note` values into it, then remove `admin_note` from client_records. If the column is not used, remove it safely. Clients must never be able to read internal staff notes through the API.

## 2. Restrict notification updates

Authenticated users should only be able to set `read_at` on notifications where `user_id = auth.uid()`. They must not be able to edit title, body, user_id or created_at. Use column-level grants or a `mark_notification_read(notification_id)` security-definer function that validates ownership. Revoke broad UPDATE privileges.

## 3. Scope clinical access to the requested psychologist

Update the clinical_notes SELECT policy so an Admin can read a note only when an approved, unexpired clinical_access_request exists for the same `client_id` AND the same `psychologist_id` as the note. Preserve assigned-psychologist access. Ensure the decision function can only be called by the psychologist assigned to that request, and decisions are one-time only.

## 4. Add safe client assignment workflow

Create a function such as `assign_client_psychologist(_client_id uuid, _psychologist_id uuid, _onboarding_status text)` that:
- allows Admin and Operations only;
- validates that the target user has the client role and the psychologist exists and is active;
- atomically upserts client_records;
- validates allowed onboarding statuses;
- creates an audit log entry;
- notifies the client and psychologist without including clinical details;
- handles reassignment safely and returns a useful error if a policy restriction applies.

Do not grant frontend users direct permission to bypass this function for assignment/status changes.

## 5. Configure private payment-proof storage

Create a private bucket named `payment-proofs` with conservative file-size and MIME-type restrictions (PDF, JPEG, PNG only). Storage policies must ensure:
- clients can upload only to an object path scoped to their own auth user ID;
- clients can only access their own proof objects;
- Admin/Operations can read objects for payment verification;
- psychologists and other clients cannot read proof objects;
- public access is disabled.

Update `submit_payment_proof` to verify that the object path belongs to the authenticated client and is linked to the specified payment row. Do not accept arbitrary paths. Use short-lived signed URLs for staff review.

## 6. Verify workflow and RLS invariants

Add database tests or a repeatable verification script covering:
- a new signup always receives client role unless a valid unused invitation exists;
- a user cannot self-promote;
- Operations cannot grant Admin roles;
- clients cannot read other clients' profiles, records, appointments, payments, notes or storage objects;
- a psychologist can read only assigned clients and their own appointments/settlements;
- a psychologist cannot read payment-proof files;
- a client cannot read internal staff notes;
- Admin clinical-note access expires and is limited to the approved psychologist;
- payment and settlement state transitions reject invalid orderings;
- concurrent booking attempts cannot reserve the same slot twice;
- assignment and notification actions are audited and idempotent where appropriate.

## 7. Keep the current app compatible

Return the final function signatures, bucket name, policies and any environment/secrets configuration needed by the frontend. Do not silently change table or column names used by the application.
# Psychology for Soul — Centre OS

A role-based operations platform for an online psychological support centre.

## Product areas

- **Admin:** account roles, psychologist activation and fees, client matching, appointments, payment and settlement oversight, centre policies, audit activity, and controlled clinical-record access.
- **Operations:** client onboarding, scheduling, availability, payment verification, settlement preparation, and profile management.
- **Psychologist:** appointments, availability, assigned clients, private session notes, clinical-access decisions, earnings, settlements, and notifications.
- **Client:** appointment booking, appointment status, payment references, profile details, and notifications.

## Architecture

- TanStack Start + React + TypeScript.
- Supabase for persistent records, database workflows, and row-level security (RLS).
- Lovable Auth for hosted sign-in and account registration.
- Role routing is enforced in the server route guard; data access is enforced by Supabase RLS and database workflow functions.
- Sensitive workflow transitions use database functions rather than direct table updates.

## Local development

The repository includes a Bun lockfile. Use Bun to install the pinned dependency graph:

```sh
bun install --frozen-lockfile
bun run dev
```

Useful checks:

```sh
bun run test
bun run build
bun run lint
```

GitHub Actions runs the test suite and production build for pull requests.

## Environment and secrets

Configure the environment variables required by the Supabase and Lovable Auth integrations in your local environment or hosting provider's secret manager. Never commit `.env`, private auth credentials, service-role keys, or client information. Use only the Supabase publishable key in browser-facing configuration; keep service-role credentials server-side.

## Go-live requirements

This repository is still under active implementation. Before accepting real clients or clinical information:

1. Review and merge the security-baseline pull request; rotate any credential that was ever stored in repository history if it was private.
2. Verify the Lovable Auth tenant, redirect URLs, registration policy, and server-side secrets in the hosting environment.
3. Test Admin, Operations, Psychologist, and Client accounts independently.
4. Verify Supabase RLS, storage access, backups, audit records, and recovery procedures.
5. Connect and test payment-proof uploads and notification delivery.
6. Complete the appointment, payment, cancellation, rescheduling, clinical-access, and settlement test scenarios.
7. Add and verify real psychologist profiles, credentials, fees, policies, and centre contact details.
8. Complete a privacy/security review and confirm applicable clinical, data-protection, and professional requirements.

**Do not use real client or clinical data in the current prototype.** This application is not an emergency service.

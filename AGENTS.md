<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Architecture

- Portals run on Lovable Cloud tables with Lovable Auth sign-in; access is enforced by database policies and workflow functions, never by hiding screens alone. Why: the centre requires real role separation.
- One role per account in `user_roles`; staff roles come only from an email invitation or an Admin, new sign-ups become clients. Why: nobody may promote themselves.
- Status changes (booking, payment, settlement, role) go through the database workflow functions, not direct table writes. Why: keeps rules and the activity log in one place.
- `/portal/$role/$section` is guarded by the account's real role; menus live in `src/lib/centre-rules.ts`.
- `src/lib/demo-data.ts` and the demo provider now serve only public-page display content (currency picker, placeholder profiles), never portal records.

## Git sync rules for every session

- Use one local clone. If the current folder is already this repo, do not clone again, and never overwrite existing files.
- At the start of every session, run `git status`, then `git fetch`, then `git pull --ff-only` on the current branch.
- If there are uncommitted changes or the branches have diverged, stop and explain it to the owner before doing anything else.
- After each finished piece of work, run the checks (lint, test, build), commit, and push to a working branch. Never push directly to `main`.
- Open a draft pull request if none is open for that branch.
- Ask the owner before merging a pull request, deploying, or changing DNS or nameservers.
- On Windows, if Git reports `Filename too long`, clone with `git clone --config core.longpaths=true <url>`.

## Project rules

- Scrims belong to the FPP NOVA team in the Lovable Cloud `scrims` table (authenticated members read; only protected `user_roles` moderators write) and read/written from the browser through `src/lib/scrims-cloud.ts`; all statistics and the row/backup mapping are pure functions in `src/lib/scrims.ts`, covered by `src/test/scrims.test.ts` — why: the page stays a thin view and JSON backups stay compatible with the original tool.
- The whole app sits behind sign-in: pages live under `src/routes/_authenticated/` (there is no public `src/routes/index.tsx`); `/auth` and `/reset-password` are the only public pages — why: team scrims require sign-in.
- Meta uses the security-invoker `team_meta_stats` aggregate and pure tier rules in `src/lib/team-meta.ts`; matchup writes use protected Cloud tables — why: rankings cover every readable scrim without bypassing team access.
- Signed-in accounts request admission and only moderator approval grants membership; permanent moderators live in `user_roles`, while code access for approved members is bound to the verified auth session and current code hash — why: neither signup nor an invite may bypass admission, and invite redemption must not grant a permanent moderator role or survive code rotation.
- Account nicks live in owner-only `profiles`; nickname sign-in resolves the account only in a server helper and delegates password verification to Cloud Auth, returning only authenticated session tokens — why: alternate login must not expose emails or introduce separate passwords or roles.
- Reviewed FPP player KDA lives on the scrim and rankings use a security-invoker aggregate; missing numbers remain null and incomplete players do not rank — why: old games and uncertain photo readings must not fabricate statistics.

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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

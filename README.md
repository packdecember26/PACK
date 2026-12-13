# PACK

A mobile-first gothic Fate collector and auto-battler. Open packs, deploy a squad, pick a formation, and clear arenas to earn more pulls. Lore is optional. No real payments or competitive ranking.

- Play: https://packdecember26.github.io/PACK/
- Serve locally: `python3 -m http.server 8000` and open `http://localhost:8000/`.
- Tests: `npm ci && npm test` (Node and isolated PostgreSQL).
- Cloud-save migration and tests live in `supabase/migrations` and `tests`. The cloud beta uses a **separate** new Supabase project, not legacy PACK.
- Guest and account saves are separate on purpose. A failed sign-in or unavailable cloud save must never overwrite progress. A conflicting save is protected, and the device's copy can be downloaded.
- Configure Supabase Auth **Site URL** and allowed redirect to the Pages URL before relying on email confirmation or password reset. Use an account/email you control for end-to-end auth QA. Supabase’s built-in mail delivery is team-only; configure custom SMTP or a Send Email Hook before public sign-up. Do not disable email verification to bypass mail setup.
- Cloud save snapshots are private and version-checked, **not server-authoritative gameplay**. Do not reuse these snapshots as a ledger for money, competitive ranking, or purchase entitlements.

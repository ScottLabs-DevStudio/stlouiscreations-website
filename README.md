# St. Louis Creations Website

## Getting Started

This repo's assigned local ports are:

- Normal dev port: `3000`
- Alternate / preview / debug port: `3001`

Run the development server on the normal port:

```bash
npm run dev -- -p 3000
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

If port `3000` is occupied or you need a parallel preview/debug session, use the alternate port:

```bash
npm run dev -- -p 3001
```

Open [http://localhost:3001](http://localhost:3001) for the alternate session.

See [docs/local-port-map.md](docs/local-port-map.md) for the full local project port map.

## Quote Delivery

The public quote form posts to the same-origin `/api/contact` Route Handler. Production sends the validated request through Microsoft Graph from the sender mailbox `Media@digitalenergymedia.com` to the fixed recipient alias `contact@stlouiscreations.com`; the existing server-side Exchange rule moves delivered messages into `_StLouisCreations`.

The Graph application is authorized only through Exchange Application RBAC scoped to the sender mailbox. Do not grant tenant-wide Microsoft Graph `Mail.Send` in Entra.

Vercel Production requires these server-only variables: `MS_TENANT_ID`, `MS_CLIENT_ID`, `MS_CLIENT_SECRET`, and `MS_FROM_EMAIL`. Preview deployments intentionally do not receive them. Never prefix these variables with `NEXT_PUBLIC_` or commit their real values.

Provision and verify this path in the approved Microsoft 365 and Vercel admin runbook: confirm the Exchange Application RBAC assignment remains mailbox-scoped to `Media@digitalenergymedia.com`, set the four variables in Vercel Production only, then submit one controlled Production quote and confirm it reaches `contact@stlouiscreations.com` and is moved to `_StLouisCreations`. Do not remove the existing Production Formspree variable until that delivery check succeeds.

## Filament Guide lead magnet

`/filament-guide` posts to the same-origin `/api/filament-guide/lead` Route Handler, which validates the lead, rejects the honeypot, applies a per-IP limit of 5 submissions per hour, and inserts into Supabase `filament_guide_leads` with the service role key. On success the browser gets a 15-minute HMAC-signed link to `/api/filament-guide/download`, which serves `private/filament-guide/st-louis-creations-filament-guide.pdf` (not under `public/`).

- Server-only variables: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `FILAMENT_GUIDE_SIGNING_SECRET` (32+ characters). Without them the route answers 503 and logs only the missing variable names.
- Lead notification: `LEAD_NOTIFY_ENABLED="true"` emails each lead to `LEAD_NOTIFY_TO` (default `contact@stlouiscreations.com`) through the same Microsoft Graph sender as quote delivery, so it also needs the four `MS_*` variables. The lead is never emailed.
- Schema: `supabase/migrations/20261231000000_filament_guide_leads.sql` (RLS enabled, no anon or authenticated policies). Apply it to the Supabase project by hand; `npm run db:migrate` only targets the Neon `DATABASE_URL`.
- The rate limit is stored in `filament_guide_rate_limit_events` as keyed hashes of client IPs. The `filament_guide_consume_rate_limit` function counts and records each attempt atomically under a per-key lock (execute granted to `service_role` only). If that table is unreachable the route fails closed with 503.
- Assets: see [content/filament-guide/README.md](content/filament-guide/README.md). `npm run hero:build` regenerates the hero renditions, `npm run guide:photos` the landing-page photo renditions, and `npm run guide:pdf` the PDF.

## Telnyx inbound voicemail pilot

The 24x7 inbound TeXML app answers **+13143500006** only. Operator paste list (Telnyx Mission Control + Vercel env): [docs/telnyx-voicemail-pilot.md](docs/telnyx-voicemail-pilot.md). Do not buy numbers, do not raise auto-recharge, do not assign the app to any other DID.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

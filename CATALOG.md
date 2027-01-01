# ForexLAB Access catalog integration

The advisor catalog, developer profiles, performance figures and research come from the ForexLAB
Rebate (Django) project, which is the only source of truth (`docs/access-catalog.md` there). This
site reads Django's **public, read-only JSON API** on the server. It never reads Django's
database and keeps no copy or fixture of the catalog.

## Data contract (API version 2)

| Request | Response |
|---|---|
| `GET {API}/advisors/` | `{ version: 2, generatedAt, advisors: AdvisorCard[] }` |
| `GET {API}/advisors/{slug}/` | `{ version: 2, advisor: AdvisorDetail }`, or 404 if not public |
| `GET {API}/developers/{slug}/` | `{ version: 2, developer: DeveloperDetail }`, or 404 |

Slugs follow the shared public slug policy `^[a-z0-9]+(?:-[a-z0-9]+)*$` (`isSlug`). Types are in
`lib/catalog.ts` and `lib/performance.ts`. License prices are not part of the API or of this site.

## Pages

- **`/`**: the advisor panel lists up to three advisors with image, developer, platform and all-time
  growth, and "View all N advisors".
- **`/advisors`**: every published advisor (`components/advisors/AdvisorCard.tsx`).
- **`/advisors/{slug}`**: product facts, key metrics, interactive track record, the developer's
  description, ForexLAB's own review and backtests, then evaluation and terms. Supported
  brokers and account types are shown only in the Rebate dashboard, when a client selects an advisor.
- **`/developers/{slug}`**: profile, verified links and that developer's advisors.

Unknown and unpublished slugs give 404. If the API cannot be read, lists say that the catalog is
temporarily unavailable and detail pages show `app/error.tsx`; an outage is never a 404. There is
no `loading.tsx`: streaming would answer unknown slugs with status 200.

## Figures and charts

- Figures are shown only when the server sent them; otherwise the card says "Performance data
  pending". A missing single figure is "Not provided".
- `SeriesChart` draws straight lines between real dated points: nothing is smoothed or estimated.
- An advisor can have several monitored accounts (`otherAccounts`). The buttons above the figures and the
  chart switch between them; cards show the main account only, and accounts are never combined.
- Shorter periods are recalculated in the browser from the daily data and labelled so.
- In a backtest, net profit, Calmar and Sortino are red below zero and greener the higher they are (`resultTone` in
  `lib/performance.ts`). Like the drawdown colours, this is a scale of the past value.
- Drawdown colours (below 10%, 10–20, 20–30, 30–50, 50% and more) are a scale of the past value. There
  are no scores or rankings.

## Buttons

`.fx-btn` with `--primary` or `--secondary` in `app/globals.css`. Closed actions use
`aria-disabled="true"`, pending ones `aria-busy="true"`.

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `ACCESS_CATALOG_API_URL` | none, must be set | API base (server side only). Needed at build time too: images are accepted only from this host. No default host, so an unset variable never contacts a real environment; unset means "unavailable". |
| `NEXT_PUBLIC_ACCESS_ONBOARDING` | off | `open` shows "Select" and the sign-up for Access. Off: "Coming soon", and no link leads to a Rebate page that is hidden while Access is closed there. Build time. |
| `NEXT_PUBLIC_ACCESS_REFERRALS` | off | `open` shows the referral program and carries `?ref=` codes. Works only together with open onboarding. Build time. |
| `NEXT_PUBLIC_ACCESS_INDEXABLE` | off | `true` allows search engines and fills the sitemap. Build time. |
| `NEXT_PUBLIC_ACCESS_SITE_URL` | `https://access.ea-forexlab.com` | Base of canonical and social links. Build time. |
| `ACCESS_CATALOG_REVALIDATE_SECONDS` | `60` | Revalidation of the advisor list. `0` = always fresh, for local review. Profiles are never cached, so a withdrawn one disappears at once. |

If the variable is unset or the API is unreachable, the pages say that the catalog is unavailable and log
`[access-catalog] … unavailable`. Nothing is invented or cached locally.
The API has its own switch in Rebate (`ACCESS_PUBLIC_CATALOG_ENABLED`); switched off, it counts as unreachable, not as "not found".

## Sample advisors

An advisor with `demonstration: true` is fictional. It is listed apart under "Sample Profiles", and its card, profile, charts,
tests and social preview are labelled "Sample data". It has no product links, cannot be selected and is left out of the
sitemap and of structured data. The homepage shows samples only when nothing real is published. Production needs none.

## Check a running site

```bash
corepack pnpm check:site SITE_URL REBATE_URL API_URL
```

It visits every page, image and report, and fails on an error, a missing `noindex`, a missing sample label, or a link to a Rebate
page that is hidden while Access is closed. It is written for that state: with open onboarding its link rule no longer applies.

## Local startup

1. In the Rebate project, start the API on a
   disposable database (see `config/settings_catalog_local.py`):
   ```bash
   export DJANGO_SETTINGS_MODULE=config.settings_catalog_local   # PowerShell: $env:DJANGO_SETTINGS_MODULE = "config.settings_catalog_local"
   python manage.py migrate
   python manage.py seed_demo
   python manage.py createsuperuser
   python manage.py runserver 127.0.0.1:8766
   ```
   In `/admin/`, add a vendor and an advisor, then publish the advisor.
2. In this project:
   ```bash
   export ACCESS_CATALOG_API_URL=http://127.0.0.1:8766/api/access/catalog ACCESS_CATALOG_REVALIDATE_SECONDS=0
   corepack pnpm build
   corepack pnpm start --hostname 127.0.0.1 --port 3300
   ```
   Then open http://127.0.0.1:3300.

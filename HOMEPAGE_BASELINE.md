# Approved homepage baseline

The ForexLAB Access homepage below is approved as final by the owner (16 November 2026).
It is the visual baseline for all later work.

| | |
|---|---|
| Repository | ForexLAB Access Finsage |
| Branch | `access-policy-v2` |
| Commit | `2a946970947f29832ae4d19de995179140288c59` (`2a94697`, "Cancel superseded and disposed section-navigation landings") |
| Framework | Next.js 16.3.2, production build (`next build`, served with `next start`) |
| Reviewed build | `BUILD_ID` `EZ0A4k113oIDVF0IUX4Kv`, built 2026-11-16 14:48:32 UTC |
| Review preview | http://127.0.0.1:3382/, paired with the demo backend http://127.0.0.1:8783/ |

The reviewed build was made with demo-only environment values:
`NEXT_PUBLIC_REBATE_URL=http://127.0.0.1:8783`,
`ACCESS_CATALOG_API_URL=http://127.0.0.1:8783/api/access/catalog`,
`ACCESS_CATALOG_REVALIDATE_SECONDS=0`. A production build must use the same commit with the
production values; the build ID is local and differs per build.

## Rules

- Do not change the homepage layout, copy, animations or interactions without a new
  explicit request from the owner.
- Necessary legal-link updates (Terms, Privacy, Access Terms) may be made without
  redesigning the page.
- Any approved change is recorded here as a new baseline entry with its commit and build.

## Approved changes

| Date | Request | Change |
|---|---|---|
| 23 December 2026 | Owner's brief "Public Website and Client Dashboard Modernization" | The advisor panel shows published advisors with image, developer and all-time growth instead of fictional products and prices. "Explore Advisors" and "Get Access" use the blue-to-cyan button style. Layout, other copy and animations are unchanged. The commit and build are recorded here after the owner's visual approval. |
| 31 December 2026 | Owner's replacement for the claim that every advisor is evaluated before it is listed | The text under "Our Evaluation Goes Further." is the owner's sentence. The top strip, hero line, first step of "How Access works", first "How Access Is Funded" card and its subtitle, one FAQ answer, the empty state and the page description no longer promise an evaluation before listing. Layout and animations are unchanged. |

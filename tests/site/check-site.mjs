/*
 * Walks every page of a running site that is reachable from the homepage and the catalog, in the
 * state of the public release: onboarding and the referral program closed, not indexable.
 *
 *   node tests/site/check-site.mjs http://127.0.0.1:3300 http://127.0.0.1:8766 [http://127.0.0.1:8766/api/access/catalog]
 *                                  (the site)            (NEXT_PUBLIC_REBATE_URL) (the API, when it is on)
 *
 * With the API address it also checks that every published advisor has a page, that every sample is
 * labelled and that no real advisor is. Fails when a page or image does not load, when a page may be indexed, or when a link leads to a
 * Rebate page that is hidden while Access is closed there. Only read-only GET requests are sent.
 */
const [site, rebate, api] = process.argv.slice(2).map((value) => value?.replace(/\/$/, ""));
if (!site || !rebate) {
  console.error("Usage: node tests/site/check-site.mjs SITE_URL REBATE_URL [API_URL]");
  process.exit(2);
}

/** The Rebate pages that exist for everyone while the Access sections are hidden. */
const REBATE_PATHS = [/^\/$/, /^\/login\/?$/, /^\/dashboard\/?$/, /^\/terms\/?$/, /^\/privacy\/?$/, /^\/api\/access\/catalog\/backtests\/[0-9a-f-]{36}\/report\/$/];
const decode = (value) => value.replaceAll("&amp;", "&");
const problems = [];
const pages = new Map(); // path -> HTML
const files = new Set();
const external = new Set();
let queue = ["/", "/advisors"];

async function visit(path) {
  const response = await fetch(site + path);
  const html = await response.text();
  pages.set(path, html);
  if (response.status !== 200) problems.push(`${path}: HTTP ${response.status}`);
  if (!/<meta name="robots" content="[^"]*noindex/.test(html)) problems.push(`${path}: noindex is missing`);
  for (const [, raw] of html.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)) {
    const url = new URL(decode(raw), site + path);
    if (!url.protocol.startsWith("http")) continue;
    if (url.origin === new URL(rebate).origin) {
      if (!REBATE_PATHS.some((allowed) => allowed.test(url.pathname))) problems.push(`${path}: links to the hidden page ${url.pathname}`);
      if (url.searchParams.has("ref")) problems.push(`${path}: a referral code in ${url}`);
      if (url.pathname.endsWith("/report/")) files.add(url.href);
    } else if (url.origin === new URL(site).origin) {
      if (/\.\w+$/.test(url.pathname)) files.add(url.href);
      else if (!pages.has(url.pathname)) queue.push(url.pathname);
    } else external.add(url.host);
  }
  for (const [, raw] of html.matchAll(/<img\b[^>]*?\ssrc="([^"]+)"/g)) files.add(new URL(decode(raw), site).href);
}

while (queue.length) {
  const batch = [...new Set(queue)].filter((path) => !pages.has(path));
  queue = [];
  batch.forEach((path) => pages.set(path, ""));
  await Promise.all(batch.map(visit));
}
await Promise.all(
  [...files].filter((href) => href.startsWith("http")).map(async (href) => {
    const response = await fetch(href);
    await response.arrayBuffer();
    if (response.status !== 200) problems.push(`${href}: HTTP ${response.status}`);
    else if (href.endsWith("/report/") && !/^attachment/.test(response.headers.get("content-disposition") ?? "")) problems.push(`${href}: not a download`);
  }),
);
const referrals = await fetch(`${site}/referrals`);
if (referrals.status !== 404) problems.push(`/referrals: HTTP ${referrals.status}, expected 404`);

if (api) {
  const { advisors } = await (await fetch(`${api}/advisors/`)).json();
  for (const { slug, demonstration, developer } of advisors) {
    for (const path of [`/advisors/${slug}`, developer.slug && `/developers/${developer.slug}`].filter(Boolean)) {
      const html = pages.get(path);
      if (html === undefined) problems.push(`${path}: no page links to it`);
      else if (html.includes("Sample data") !== demonstration) problems.push(`${path}: ${demonstration ? "a sample without its label" : "a real advisor labelled as a sample"}`);
      else if (demonstration && html.includes("application/ld+json")) problems.push(`${path}: a sample described to search engines as a product`);
    }
  }
}

console.log(`${pages.size} pages: ${[...pages.keys()].sort().join(" ")}`);
console.log(`${files.size} images and downloads; other hosts linked: ${[...external].sort().join(", ") || "none"}`);
for (const problem of problems) console.error(`FAIL ${problem}`);
console.log(problems.length ? `${problems.length} problem(s)` : "OK");
process.exit(problems.length ? 1 : 0);

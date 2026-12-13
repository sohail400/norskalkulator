# Deploying norskalkulator.com to Cloudflare

Two stages:
1. **Staging (Phase 6, now):** Cloudflare builds the site from GitHub and publishes it on a test address (`*.workers.dev`). Google is told not to index it. **The live site and the domain are not touched.**
2. **Launch (Phase 8, later):** the domain is moved to Cloudflare. Only the site owner does this, using the checklist below.

Every push to `main` on GitHub rebuilds the site automatically (about 2–3 minutes).

---

## 1. Staging (done 2026-12-12)

Cloudflare **Workers** project `norskalkulator`, connected to GitHub `sohail400/norskalkulator`, branch `main`. It serves the static files in `out/` (config: `wrangler.jsonc`, no server code).

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Node version | 22 (`.node-version`) |
| Staging address | the project's `*.workers.dev` address (sends `X-Robots-Tag: noindex`) |

Check a deployment: `node scripts/compare.mjs https://<host>` and `node scripts/check-staging.mjs https://<host>`.

**Note:** staging contains the Google tag, Ahrefs and AdSense code. AdSense serves no ads there. If you browse staging yourself, those visits can appear in Google Analytics under the workers.dev hostname; the automated tests block all such hits.

---

## 2. Launch checklist (Phase 8: the site owner, with Claude's help)

**Current DNS (public lookup, 2026-12-13)**, for rollback:
| Record | Value |
|---|---|
| Nameservers | `ns1.dns-parking.com`, `ns2.dns-parking.com` (Hostinger) |
| A `norskalkulator.com` | `212.85.28.155` |
| AAAA `norskalkulator.com` | `2a02:4780:1:549:0:1248:f08e:8` |
| CNAME `www` | `norskalkulator.com` |
| MX / TXT on the main name | none found, so no email on this domain to protect (still compare with Hostinger's own list, which can hold subdomain records a lookup doesn't show) |

**Before launch day**
- [ ] Phase 7 report shows zero unexplained differences on staging.
- [ ] Full WordPress backup downloaded. **Keep the Hostinger plan active for at least 1 month** (fallback).
- [ ] Screenshot/export of all current DNS records at the current DNS provider, **especially email (MX, TXT/SPF, DKIM, DMARC)** and any verification records (Google Search Console, AdSense).
- [ ] AdSense baseline noted (revenue, page RPM, impressions: last 30 and 90 days).
- [ ] Pick a quiet time (weekday morning, not 20 Dec – 2 Jan).

**Move the domain to Cloudflare** (if its DNS is not already on Cloudflare)
1. Cloudflare dashboard → **Add a domain** → `norskalkulator.com` → Free plan. Cloudflare imports the DNS records.
2. **Compare the imported records with your screenshot.** Every MX/TXT record must be there, or email stops working.
3. At the domain registrar, change the nameservers to the two Cloudflare shows. (Until the site is attached in step 5, the records still point to Hostinger, so the live WordPress site keeps working.)

**Cloudflare settings for the domain, before switching**
- **SSL/TLS** → mode **Full (strict)**; **Edge Certificates** → **Always Use HTTPS: On**.
- **Scrape Shield → Email Address Obfuscation: Off.** (Otherwise Cloudflare rewrites the email address on /kontakt-oss/ and changes page content.)
- **Speed → Optimization:** Rocket Loader **Off** (it changes how calculator scripts load).
- **Rules → Redirect Rules** (create in this order):
  1. *www → norskalkulator.com*: when hostname equals `www.norskalkulator.com` → dynamic redirect to `concat("https://norskalkulator.com", http.request.uri.path)`, status **301**, preserve query string.
  2. *Uppercase URLs → lowercase* (approved change): custom filter expression
     `(http.host eq "norskalkulator.com" and lower(http.request.uri.path) ne http.request.uri.path and not http.request.uri.path contains "%" and not starts_with(http.request.uri.path, "/wp-content/") and not starts_with(http.request.uri.path, "/_next/"))`
     → dynamic redirect to `concat("https://norskalkulator.com", lower(http.request.uri.path))`, status **301**, preserve query string.

**Switch (about 5 minutes)**
5. Compute → Workers & Pages → `norskalkulator` → **Settings → Domains & Routes → Add → Custom domain** → `norskalkulator.com`, then again for `www.norskalkulator.com`. If Cloudflare says a DNS record already exists for that name, note its value (Hostinger IP, needed for rollback), delete only that A/AAAA/CNAME record, and add the custom domain again. Email records (MX/TXT) are not affected.
6. Wait 1–5 minutes, then open https://norskalkulator.com/tabelltrekk-kalkulator/ in a private window.

**Right after switching (with Claude)**
- [ ] Claude runs `compare.mjs` and `check-staging.mjs` against the real domain: pages, redirects, sitemaps, robots.txt, ads.txt, and **no `X-Robots-Tag: noindex`** on the real domain.
- [ ] Ads visible on a few pages; AdSense shows impressions within a few hours.
- [ ] Consent banner appears on first visit from Norway (private window).
- [ ] Google Analytics Realtime shows visits.
- [ ] Search Console → Sitemaps → resubmit `sitemap_index.xml`; URL Inspection on 5 top pages (live test).
- [ ] Email still works (send a test email to and from the domain address).

**Rollback (if something is badly wrong)**
In Cloudflare DNS, point `norskalkulator.com` and `www` back to the Hostinger IP address from your screenshot (remove the two custom domains from the Workers project, then re-add those records). The WordPress site is back within minutes. Nothing on Hostinger is changed by the migration.

**After launch (Phase 9, 2–4 weeks):** daily check of Search Console (coverage, clicks), AdSense (RPM, impressions) and Analytics against the baseline.

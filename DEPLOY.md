# Deploying norskalkulator.com to Cloudflare

Two stages:
1. **Staging (Phase 6, now):** Cloudflare builds the site from GitHub and publishes it on a private test address (`*.pages.dev`). Google is told not to index it. **The live site and the domain are not touched.**
2. **Launch (Phase 8, later):** the domain is moved to Cloudflare. Only the site owner does this, using the checklist below.

Every push to `main` on GitHub rebuilds the site automatically (about 2–3 minutes).

---

## 1. Staging: connect Cloudflare to GitHub (you, about 10 minutes)

1. Log in to **dash.cloudflare.com** (create a free account if you don't have one).
2. In the left menu open **Workers & Pages**, then click **Create** (or **Create application**).
3. Choose the **Pages** tab, then **Import an existing Git repository** (may be labelled **Connect to Git**).
4. Click **Connect GitHub**. When GitHub asks which repositories Cloudflare may access, choose **Only select repositories** → `sohail400/norskalkulator`. Click **Install & Authorize**.
5. Select `norskalkulator` and click **Begin setup**.
6. Fill in exactly:

   | Setting | Value |
   |---|---|
   | Project name | `norskalkulator` (the test address becomes `norskalkulator.pages.dev`; any free name is fine) |
   | Production branch | `main` |
   | Framework preset | **None** (do *not* pick "Next.js"; this site is plain static files) |
   | Build command | `npm run build` |
   | Build output directory | `out` |
   | Root directory | *(leave empty)* |
   | Environment variable | `NODE_VERSION` = `22` (under *Environment variables (advanced)*) |

7. Click **Save and Deploy**. Wait until the build shows **Success**.
8. **Do not add a custom domain yet.**
9. Send Claude the address Cloudflare shows (e.g. `https://norskalkulator.pages.dev`).

Claude then checks every URL on staging against the live site (Phase 7).

**Note:** pages on the staging address still contain the Google tag, Ahrefs and AdSense code. AdSense does not serve ads there (not an approved domain). If you browse staging yourself, a few visits from the hostname `norskalkulator.pages.dev` can appear in Google Analytics; Claude's tests block all such hits.

---

## 2. Launch checklist (Phase 8: the site owner, with Claude's help)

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
     `(http.host eq "norskalkulator.com" and lower(http.request.uri.path) ne http.request.uri.path and not starts_with(http.request.uri.path, "/wp-content/") and not starts_with(http.request.uri.path, "/_next/"))`
     → dynamic redirect to `concat("https://norskalkulator.com", lower(http.request.uri.path))`, status **301**, preserve query string.

**Switch (about 5 minutes)**
5. Workers & Pages → the `norskalkulator` project → **Custom domains** → **Set up a custom domain** → `norskalkulator.com`, then again for `www.norskalkulator.com`. Cloudflare replaces the A/CNAME records for these two names with the Pages site. Email records are not affected.
6. Wait 1–5 minutes, then open https://norskalkulator.com/tabelltrekk-kalkulator/ in a private window.

**Right after switching (with Claude)**
- [ ] Claude runs the full URL comparison against the real domain: pages, redirects, sitemaps, robots.txt, ads.txt.
- [ ] Ads visible on a few pages; AdSense shows impressions within a few hours.
- [ ] Consent banner appears on first visit from Norway (private window).
- [ ] Google Analytics Realtime shows visits.
- [ ] Search Console → Sitemaps → resubmit `sitemap_index.xml`; URL Inspection on 5 top pages (live test).
- [ ] Email still works (send a test email to and from the domain address).

**Rollback (if something is badly wrong)**
In Cloudflare DNS, change the `norskalkulator.com` and `www` records back to the Hostinger IP address from your screenshot (or remove the custom domains from the Pages project and re-add those records). The WordPress site is back within minutes. Nothing on Hostinger is changed by the migration.

**After launch (Phase 9, 2–4 weeks):** daily check of Search Console (coverage, clicks), AdSense (RPM, impressions) and Analytics against the baseline.

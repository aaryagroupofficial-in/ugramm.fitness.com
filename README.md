# Ugramm Fitness – Website

Static website (HTML + CSS + JS). No build step, no server code. Upload the **contents of this folder** to the root of your hosting and you're live.

## 1. Before you upload (3 quick things)
1. **Set your domain** (used for SEO, sharing previews, sitemap):
   `python3 set-domain.py https://www.yourdomain.com`
   (or find/replace `https://www.ugrammfitness.com` in `index.html`, `sitemap.xml`, `robots.txt`, `llms.txt`)
2. **Add trainer photos** – replace these files, keeping the same names, portrait ~800×1000 JPG:
   `assets/img/trainers/madhan.jpg`, `hari.jpg`, `akashay.jpg`, `trainer-4.jpg`
3. **4th trainer** – in `index.html` search `TRAINER-4`, put the real name, role and bio (front + back of the card).

## 2. Things to confirm / edit in index.html
- **Gym timings**: currently "Please call to confirm". Add real hours in the Contact section and in the FAQ; you can also add `openingHoursSpecification` in the JSON-LD at the top.
- **Plan names**: you sent two "Annual" plans (₹9,999 and ₹11,999). I named them *Annual* and *Annual Plus* – rename or add what each includes (search `Annual Plus`, also in JSON-LD, FAQ, table, llms.txt).
- **Plan inclusions** ("All training zones", "Trainer guidance") are generic – edit to match what is really included.
- **Map pin / geo coordinates** (`13.0070, 77.7010`) are approximate – replace with the exact latitude/longitude from Google Maps (search `geo.position`, `ICBM`, `GeoCoordinates`).
- **Social links**: add Instagram/Facebook/Google Business URLs as `"sameAs": [...]` in the JSON-LD.

## 3. SEO / GEO / AEO included
- Optimised title, description, canonical, Open Graph & Twitter cards, hreflang, geo meta tags
- JSON-LD: ExerciseGym/LocalBusiness (address, geo, phone, offers for all 9 plans, amenities, trainers), WebSite, WebPage (speakable), FAQPage
- FAQ section written as direct answers (for Google, ChatGPT, Perplexity, voice assistants)
- `llms.txt` (AI-readable summary), `robots.txt` allowing AI crawlers, `sitemap.xml`, `site.webmanifest`
- Semantic HTML, alt text, fast self-hosted fonts & Three.js (no CDN), lazy-loaded images, `.htaccess` / `_headers` for caching + compression

**After going live (important for ranking):**
1. Create/claim **Google Business Profile** – same name, address, phone as the website.
2. Add the site in **Google Search Console** and submit `sitemap.xml`; do the same in Bing Webmaster Tools.
3. Ask happy members for Google reviews.
4. Test: search.google.com/test/rich-results with your URL.

## 4. How the 3D background works
`assets/js/scene.js` draws your logo in a fixed WebGL layer behind the whole page (layered depth, orbit rings, embers, barbell). Each `<section data-scene="…">` in `index.html` says where the logo goes while that section is on screen: `logoX, logoY, rotationY, logoScale, opacity, barbellX, barbellY, barbellScale`. Change these numbers to re-choreograph. If a device has no WebGL, a CSS-animated logo is shown instead. Reduced-motion settings are respected.

## 5. Folder
```
index.html  404.html  robots.txt  sitemap.xml  llms.txt  site.webmanifest
favicon.ico  .htaccess  _headers  set-domain.py
assets/css/styles.css   assets/js/{main.js,scene.js,vendor/three.min.js}
assets/fonts/   assets/img/ (logo, gym photos, trainers, icons, og-image)
```
Enquiry forms and "Join" buttons open WhatsApp (+91 97438 05056) with the details pre-filled – no backend needed.
Preview locally: `python3 -m http.server 8000` then open http://localhost:8000

## 6. Hosting on GitHub Pages (step by step)
1. Create a GitHub repository (e.g. `ugramm-fitness`). Upload **the contents of this folder** (so `index.html` is at the top level of the repo) – including the hidden `.nojekyll` file. Easiest: GitHub Desktop, or `git add . && git commit -m "site" && git push`.
2. In the repo: **Settings → Pages → Build and deployment → Source: "Deploy from a branch"**, branch `main`, folder `/ (root)`, Save.
3. After ~1 minute the site is live at `https://YOUR-USERNAME.github.io/ugramm-fitness/`.
4. **Set that URL for SEO** (before or right after the first upload):
   `python3 set-domain.py https://YOUR-USERNAME.github.io/ugramm-fitness`
   then commit and push again.

**Better for SEO & branding – use your own domain:** buy a domain, then in **Settings → Pages → Custom domain** enter e.g. `www.ugrammfitness.com`, add the DNS records GitHub shows (CNAME `www` → `YOUR-USERNAME.github.io`), tick **Enforce HTTPS**, and run `set-domain.py` with the domain. A repo named `YOUR-USERNAME.github.io` also serves from the root.

Notes: `.htaccess` and `_headers` are ignored by GitHub Pages (harmless). The custom `404.html` works best with a custom domain or a `username.github.io` repo. To update the site later, just edit files and push.

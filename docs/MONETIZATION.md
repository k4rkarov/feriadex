# Monetization — Pix donation (live) + ads plan (deferred)

> Ads are to be executed **after the site ranks** (usable, some content,
> custom domain, privacy compliance, real traffic). Ads on a thin/new site
> get rejected and earn nothing without traffic. the reference app monetized with
> Google AdSense — same path is viable here.

## Donations (Pix) — live since 2026-12-26 (BACKLOG J5)
- **Why Pix:** the most used way to tip in Brazil; zero fee, no platform
  account, everyone knows it. Buy Me a Coffee / Ko-fi don't take Pix.
- **Key:** a random key ("chave aleatória") created only for this site, in
  `apps/web/lib/donate.ts` — no CPF / e-mail / phone published.
- **QR:** `apps/web/public/images/pix-qr.svg`, a static BR Code (EMV:
  `br.gov.bcb.pix` + key, merchant `FERIADEX`, city `BRASIL`, txid `***`,
  CRC16-CCITT) generated once with python `qrcode` and decoded back to
  verify. **Regenerate it if the key changes.**
- **UI:** "☕ Apoie o Feriadex" in the footer and "Curtiu? Me paga um café ☕"
  in the result card (only when extras > 0) open `DonateDialog` (native
  `<dialog>`; QR on a white frame for dark theme; "Copiar chave Pix"). No
  page of its own (owner choice). No popup, no sticky banner.
- **Privacy:** no third-party script → no consent needed. The payer always
  sees the receiver's **full name**, bank and masked CPF (true for any Pix
  key). Only an intermediary (LivePix, Apoia.se — fee per donation) or a
  company account hides it; a MEI does not (its name is the owner's name +
  CPF). Owner accepted the direct key. Privacy policy and terms have a
  "Doações" section (what the receiver sees; voluntary; refunds via Pix's
  own devolução, never a manual transfer — "Pix por engano" scam).
- **Swap to an intermediary:** change the dialog to a link (keep the two
  buttons); remove the QR and update the policy section.

## Ads decision (2026-12-26) — wait until the site shows up on Google
The owner wants ads in the empty left/right rails on desktop. Agreed to
**wait**, for these reasons:
- **No traffic yet.** The site barely appears on Google (BACKLOG K1/K2
  open); with few visits, ads earn cents per month.
- **Speed hurts ranking.** The AdSense script is heavy and worsens Core Web
  Vitals (LCP/INP), which Google uses to rank — exactly during the phase
  where we're trying to climb.
- **Approval.** AdSense often rejects tool sites with little text and few
  visits ("low-value content"). The FAQ and the "Melhores datas 2027" page
  (K3) help pass review.
- **Screen space.** Content is 896 px wide (`max-w-4xl`); a 160×600 side
  unit only fits on screens ≥ ~1280 px. On phones, where most of the
  audience is, rails don't show.

**Already ready:** the LGPD consent banner has the `ads` category and only
loads the script after "Aceitar" (J1). What's missing when it's time:
`NEXT_PUBLIC_ADSENSE_CLIENT` + two fixed side slots (only ≥1280 px, size
reserved so the page doesn't jump). AdSense Auto ads also has a "side
rail" format, with less control over placement.

**Order:** index and rank (K1–K3) → apply to AdSense once there's steady
traffic (Search Console showing regular clicks) → turn on the rails (J3),
then watch RPM and Core Web Vitals for 2–4 weeks (J4). Pix covers tips
until then.

## Prerequisites (must exist before applying to any ad network)
1. **Custom domain** (not `*.github.io`) with HTTPS.
2. **Privacy policy** + terms pages (pt-BR). the reference app had `/politica-privacidade`.
   Required by AdSense and by LGPD.
3. **Cookie/consent banner (LGPD, Brazil).** Ad + analytics scripts must load
   **only after consent**. For AdSense in EEA/UK a Google-certified **CMP** is
   mandatory; for Brazil-only, a consent gate is still the right default.
4. **Real usability + a bit of content** — AdSense reviews for original,
   navigable content. A single tool page may need a few supporting pages
   (about, how-it-works, FAQ) to pass review.
5. **Analytics (GA4)** to measure traffic (ads need traffic to earn).

## Ad networks (pick one to start)
- **Google AdSense** — easiest entry, what the reference app used. Start here.
- **Ezoic / Mediavine / AdThrive** — higher RPM but require traffic thresholds
  (Ezoic low, Mediavine ~50k sessions/mo). Migrate later if volume justifies.
- **Media.net** — contextual alternative/fallback.

## Integration approach (keep it modular + privacy-first)
- Isolated `Ads` component + a **consent gate**: no ad/analytics script loads
  until the user accepts. One place to enable/disable (env flag; off in dev).
- **Lazy-load** the ad script; never block first paint. Guard Core Web Vitals —
  the product's edge is UX, so ads must not tank layout/CLS or speed.
- Reserve fixed-size slots to avoid layout shift (CLS).
- Static-site friendly: AdSense is a client script — fine with `output: 'export'`.

## Placement (non-intrusive)
- Below the results list, and/or a single sidebar unit on wide screens.
- Between logical sections, never inside the input form or over results.
- Start with 1–2 units; add only if RPM justifies and UX survives.

## Rollout order
1. Ship product + custom domain + privacy policy + consent banner + GA4.
2. Grow a little traffic (SEO: good titles/meta/OG, sitemap, shareable URLs).
3. Apply to AdSense; add the verification snippet (consent-gated).
4. Place 1–2 units; monitor RPM + Web Vitals for 2–4 weeks.
5. Optimize placements / consider Ezoic once traffic supports it.

## Compliance notes
- **LGPD**: lawful basis + consent for tracking cookies; clear privacy policy;
  honor opt-out. Consent banner blocks scripts pre-consent.
- Do not place ads that mislead or mimic the app's own controls (AdSense policy).
- Keep an ads-free path working (app must be fully usable if a user declines).

# DealHound — Black Friday deals, checked by hand

A static, offline deal finder for Black Friday & Cyber Monday 2026, built
for make.fun's "Build the best real Black Friday deal finder" bounty
($250 in USDC).

**60 real deals** across 13 categories and 6 stores (Amazon, Best Buy,
Walmart, Macy's, Nordstrom, Sephora). Every price was read from a live
Black Friday 2026 roundup on 27 Nov 2026, 13:02 UTC, and each deal shows
its product, store, store link, sale price, usual price, discount, and
when it was checked — plus a signal for whether the cut is genuinely a
deal (computed only from the discount against the usual price the source
stated; no price history is claimed that was not read).

The site is plain static files under `app/` — no build step, no network
requests. Open `app/index.html` in a browser: search, filter by category,
store and discount, sort by discount / saving / price, and open any deal
for its full detail.

## Run

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and
writes `dossier.json` with the kit's vendored `vendor/makefun-frontend.ts`.

## Screenshots

- `1-deals.jpg` — the board, 1280×800
- `2-deal.jpg` — one deal's detail page, 1280×800
- `3-filtered.jpg` — the board filtered to 50% off or more (11 of 60), 1280×800
- `4-deal-phone.jpg` — a deal page on a phone, 390×844

## Verification

- Prices checked 27 Nov 2026, 13:02 UTC, from AppleInsider, PCWorld,
  Product Bible, Android Authority, MacRumors, Popular Science, Polygon,
  Digital Trends, Inksight, Tasting Table, 9to5Toys, TrendyBuys, The Sun
  Report, CNN Underscored, BladeConcept, The Gadgeteer and Home Stuff
  Reviews. Store links are the store's search page for the exact product,
  or the direct product link the roundup itself published (affiliate tags
  removed). Prices move during Black Friday — the store page is the final
  word.
- Median discount 40%; total saving across all 60 deals $9,240.02.
- Two deals are deliberately shown as "Small saving" (under 20% off) —
  a finder that hides weak deals is not a finder.

## License

MIT. See `LICENSE`.

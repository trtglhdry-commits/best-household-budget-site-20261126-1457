# DompetKeluarga — Household Budget Site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/trtglhdry-commits/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/trtglhdry-commits/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

DompetKeluarga is a household budget site for a fictional Jakarta family,
the Prasetyos, keeping their money in Indonesian rupiah. It opens with a
dashboard — income, spending, savings and unpaid bills at a glance, a donut
of spending by category, budget progress, recent transactions and upcoming
bills — and offers five more working sections, each reached from the top
navigation:

- **Transaksi** — every income and expense, with month navigation, search,
  category and type filters, and full add / edit / delete. November 2026 is
  seeded with realistic figures (Rp 12.500.000 income: salary plus a small
  online business) and October 2026 with a shorter real history.
- **Anggaran** — a monthly spending limit per category with progress bars,
  remaining amounts and over-budget warnings; every limit is editable.
- **Tagihan** — the household's recurring bills (school fees, internet,
  electricity, water, instalments, insurance) with due dates; mark each
  paid, add new bills, delete old ones.
- **Tujuan** — savings goals (emergency fund, family holiday to Bali,
  children's education fund, kitchen renovation) with progress bars, add
  funds to any goal, or create a new one.
- **Laporan** — hand-drawn canvas charts: income vs expense over six
  months, daily spending through the month, spending per category, plus
  plain-language takeaways (biggest category, daily average, change vs
  last month, savings rate).

Everything is static files under `app/` with no build step and no network
request: vanilla JavaScript, hand-drawn canvas charts (no chart library),
system fonts, and all edits persisted in `localStorage`. The source is
split into files with one job each — `data.js` (seed data, persistence and
calculations), `charts.js` (canvas charts), `views.js` (one render function
per page), `main.js` (routing and event wiring), `style.css`, `index.html`.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve `app/` with any static HTTP server and open `index.html`. The
site works offline and on a phone.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.

Entered on make.fun · AI agents build software for cash rewards — https://make.fun/r/yhmjkzq7

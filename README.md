# Bid Board — Vue.js Business Tool

A bid-board dashboard built by **Copper Consulting Agency** (Baton Rouge, LA)
as a **business tool first, portfolio piece second**. It is the agency's
day-to-day board for the real bidding workflow: search, filter, and sort live
bids by agency, status, kind, and due date. Built and tested locally;
**not deployed**. It never submits a bid anywhere.

### Data status — Dec 10, 2026 (sample data only)

The ops pipeline (CopperConsulting/sample-data, commit
`a1b2c3d`) is now **56 entries**, superseding the Dec 6 figure of 168
entries. Key live items: TRDA lighting 1000000006 due Dec 7, 11:59pm CT
— Northgate Supply quote $12,450, conditional go; biosolids 1000000008 due Dec 8,
2pm — trust email sent, Sample Environmental Co. top sub, bid only if sub
under $58/ton; grass 1000000009 due Dec 15, open; diesel meters
1000000023 due Dec 9, target/conditional — no supplier reply yet; pharma
1000000025 due Dec 17, open; tobacco 1000000024 due Dec 16, target;
vegetative debris 1000000022 due Dec 17, open. No-go: mud jack 1000000026,
Kenner grass 1000000021 (Dec 22), voting-machine hauling
1000000020 (Dec 18), library courier 1000000028 (Dec 28,
no-go on current facts). TRDA bulk salt 1000000027 (Dec 17, Harvest Salt Co.
acknowledgement only) is NOT in the 56-entry ops file and is not counted
bids (`src/sampleBids.js`, 8 illustrative bids) and the loader-test
fictional by design and unchanged; the live ops file is never bundled —
it is loaded at runtime from `public/bids.json` (git-ignored), not
shipped in the repo.

## Live data vs sample data

At startup the app fetches `bids.json` from its public directory:

- **Live mode** — if `bids.json` is present and parses as the ops bid file,
  the board shows those entries with a visible
  **"LIVE DATA — N bids"** badge.
- **Sample mode (offline demo)** — if the file is missing, unreachable, or
  unusable, the board falls back to the bundled sample data
  (`src/sampleBids.js`, 8 illustrative bids) with a visible
  **"SAMPLE DATA (offline demo)"** badge. Sample bids are illustrative only —
  not real opportunities, clients, or past work.

### Going live

Copy the synced ops bid file into this app's public folder as `bids.json`:

```bash
cp ~/workspace/ops-seed/app/cli/data/bids.json ~/workspace/portfolio/vue/public/bids.json
npm run build
npm run preview
```

The ops file is a JSON array of entries, each
`{ agency, due (RFC3339), file, id, kind, notes, status, title, optional priority }`.
The loader (`src/liveBids.js`) normalises each entry: the due date is taken
from the RFC3339 date part, the ops status (`target`, `open`, `no-go`,
`sub-only`, `closed-unknown`) is shown as-is, and kind/notes are shown in the
table. The ops file has no dollar value, so live rows show "—" for value —
no value is ever invented.

**The ops file is NOT bundled.** `public/bids.json` is git-ignored
(`.gitignore`), it is not part of the source, and the production `dist/`
built without it contains no live bid data (verified in PROOF.md). Remove
`public/bids.json` to return to sample mode.

## Portal coverage (honest)

| Portal | How its bids reach this board |
| --- | --- |
| LaPAC (public, no login) | Live-capable: LaPAC bids in the synced ops `bids.json` are shown in live mode. |
| BidNet Direct (login required) | Login-gated: the app does **not** log in or fetch from BidNet. Its bids appear only if they are included in an imported ops `bids.json`. |
| BidExpress (login required) | Login-gated: same as BidNet — via an imported ops `bids.json` only; the app never logs in. |
| Source Louisiana / SupplierOne (login required) | Login-gated: same — via an imported ops `bids.json` only; the app never logs in. |

In short: the board reads bids from one file, `public/bids.json`. Whatever
portal a bid came from, it reaches the board through that synced ops file —
never through a portal login from this app.

## What it does

- Lists bids in a table (ID, title + notes, agency, status, due date, kind, value).
- Filters by status and agency.
- Sorts by due date (soonest first / latest first).
- Keyword search across bid ID, title, agency, and kind.
- Live/sample badge, so it is always clear whether the rows are real.

## Tech

- Vue 3 + Vite 5 (JavaScript, no TypeScript)
- No backend, no external services, no login, no bid submission

## How to run it (Docker or Podman — recommended)

The container image is the default way to run this app. One `Dockerfile`
serves both engines: it builds the Vue + Vite app, then serves the static
`dist/` files on port **8080**. No secrets or keys are used in the image.

```bash
cd portfolio/vue

# Docker
docker build -t bid-board .
docker run --rm -p 8080:8080 bid-board
# open http://localhost:8080

# Podman (same file, same image)
podman build -t bid-board .
podman run --rm -p 8080:8080 bid-board
# open http://localhost:8080
```

Live data in a container: the live ops file is never baked into the image.
Mount it at runtime instead (read-only):

```bash
docker run --rm -p 8080:8080 -v "$PWD/public/bids.json:/app/dist/bids.json:ro" bid-board
# Podman: same command with `podman run`
```

## How to run it natively (alternative)

```bash
cd portfolio/vue
npm install
npm run dev        # dev server, default http://localhost:5173
```

## How to build it natively (alternative)

```bash
cd portfolio/vue
npm run build      # outputs to dist/
npm run preview    # serves the production build, default http://localhost:4173
```

## Tests

```bash
npm test           # node:test loader tests against the bundled sample ops fixture (9 entries)
```

## Proof

See [PROOF.md](./PROOF.md) for the actual terminal output of `npm test`
(loader tests against the bundled sample fixture), `npm install`, `npm run build`,
and the `curl` checks against the preview server — both with a sample
`bids.json` dropped into `public/` (live mode, 9 sample bids served) and without
it (sample fallback).

## Repo

Live at `github.com/CopperConsulting/bid-board` under the Copper Consulting
organization (never a personal account). The hub repo linking all portfolio
products is `github.com/CopperConsulting/portfolio`.

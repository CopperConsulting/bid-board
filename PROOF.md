# Proof — Bid Board (Vue 3 + Vite) — sample-data scrub

Scrubbed and re-verified Wed Dec 10, 2026 (America/Chicago). Node v24.22.1,
npm 10.9.4. Working directory: `~/workspace/portfolio-scrub/bid-board/`
(clone of `github.com/CopperConsulting/bid-board`).

## What changed in this scrub (Dec 10, 2026)

The Dec 7 pipeline summary (real bid IDs, supplier quotes, and internal
notes) was removed from `README.md` and replaced with a generic
sample-data-only statement. `PROOF.md` was rewritten: the Dec 6 live-run
sections that quoted real bid IDs, titles, and dates are gone. The loader
test no longer reads any real ops file — it now reads the bundled sample
fixture `test/sampleOpsBids.json` (9 invented entries: fake IDs
`1000000001`–`1000000009`, invented agencies, titles, and due dates in
January 2027). The app code (`src/`) is unchanged: the bundled sample
bids in `src/sampleBids.js` were already fictional. No real bid ID,
supplier/buyer name, price, date, or internal note remains in this repo
(verified by grep in §5).

## 1. `npm test` — loader tests against the SAMPLE ops fixture

Command: `npm test` (`node --test test/load-live-bids.test.mjs`).
The tests read `test/sampleOpsBids.json` and exercise the real loader in
`src/liveBids.js` (normalisation, live mode via a stub fetch serving the
fixture, and fallback on HTTP 404, network error, empty file, and
non-JSON/SPA-fallback HTML).

```
> copper-bid-board@1.0.0 test
> node --test test/load-live-bids.test.mjs

✔ sample ops fixture: every entry normalises (83.743477ms)
✔ loadBids returns live mode when fetch serves the sample ops fixture (10.346363ms)
✔ loadBids falls back to sample data on HTTP 404 (1.367723ms)
✔ loadBids falls back to sample data on network error (0.397016ms)
✔ loadBids falls back to sample data when the file has no usable bids (0.789566ms)
✔ loadBids falls back to sample data when bids.json is not JSON (SPA fallback HTML) (0.284667ms)
✔ normalizeOpsBid drops unusable entries (0.162394ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 782.788954
```

Exit code: 0. Spot-checks in the test against the fixture: first entry
`1000000005` / "Sample Bulk Road Salt, 400 tons Grade 1" / due
`2027-01-12` / status `closed-unknown` / kind `supplies-resell`; all 9
entries normalise, and every entry has `value: null` (no invented values).

## 2. `npm install`

Command: `npm install`

```
added 31 packages in 6s
```

Exit code: 0.

## 3. Live-mode build + preview (sample `bids.json` in `public/`, temporary)

The sample fixture was copied to `public/bids.json` for this check only
(`public/bids.json entries: 9`), then built:

Command: `npm run build`

```
> copper-bid-board@1.0.0 build
> vite build

vite v5.4.21 building for production...
transforming...
✓ 14 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                  0.42 kB │ gzip:  0.29 kB
dist/assets/index-B0xaIwNK.css   1.64 kB │ gzip:  0.58 kB
dist/assets/index-BzHxw7FB.js   74.96 kB │ gzip: 29.56 kB
✓ built in 5.68s
```

Exit code: 0. With `bids.json` present, `dist/` contained it
(`dist/bids.json entries: 9`) — that is the live drop-in working, not a
bundle: the file is copied from `public/`, and it is removed again in §4.

Command: `npm run preview -- --port 4173 --strictPort` (backgrounded), then curl:

```
page: 200
served bids.json entries: 9
first: 1000000005 | Sample Bulk Road Salt, 400 tons Grade 1
```

The preview served the 9-entry sample file at `/bids.json`, and the built
JS bundle contains both badge strings (`LIVE DATA` for live mode,
`SAMPLE DATA (offline demo)` for fallback). The sample bid id
`1000000005` does **not** appear in the JS bundle (grep count 0) — data
reaches the app only through `bids.json`, never through bundled code.

The preview server was stopped after the check (no vite processes remain,
port 4173 free).

## 4. Final build — ops file NOT bundled

After removing `public/bids.json`, final rebuild:

Command: `npm run build`

```
> copper-bid-board@1.0.0 build
> vite build

vite v5.4.21 building for production...
transforming...
✓ 14 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                  0.42 kB │ gzip:  0.29 kB
dist/assets/index-B0xaIwNK.css   1.64 kB │ gzip:  0.58 kB
dist/assets/index-BzHxw7FB.js   74.96 kB │ gzip: 29.56 kB
✓ built in 5.52s
```

Exit code: 0. Final state verified:

```
public/bids.json removed
dist/: assets, index.html
OK: dist/bids.json absent (ops file NOT bundled)
0
OK: no sample bid id in JS bundle
```

`public/` holds no `bids.json`, `dist/` holds only `assets/` +
`index.html`, and no sample bid id (`1000000005`) appears anywhere in
`dist/`.

## 5. Post-scrub grep — no real bid data anywhere in the repo

Grep of the whole clone (excluding `.git`, `node_modules`, `dist`) for
the scrub pattern set — real bid-number formats, supplier and buyer
names, and the business phone number: **zero matches**.
The owner's personal name appears nowhere in the repo files or the push.

## 6. Container sweep — carried forward from Dec 6, 2026 (unchanged)

Standing owner rules applied: (1) no Ollama default, (2) Docker or Podman
by default. The app has **no AI at all** — no backend, no external
services, no AI dependency in `package.json`. `Dockerfile` (multi-stage:
`node:20-alpine` build, `serve@14` on port 8080) and `.dockerignore`
(`node_modules`, `dist`, `.git`, `public/bids.json`) are unchanged by
this scrub.

### Image build: NOT verified — no container engine on this machine

`which docker podman` returned nothing (exit 1). No Docker or Podman
engine is installed here, and no engine was installed for this scrub.
The image was **not** built and is **not** build-verified; the
`Dockerfile` is verified only by reading. Build it on a machine with an
engine before claiming it works:

```bash
docker build -t bid-board .   # or: podman build -t bid-board .
```

## Result

`npm test` ✅ (7/7 against the bundled sample fixture), `npm install` ✅,
`npm run build` ✅ (live build with the sample `bids.json` present and
final build without it), preview serves the built app at HTTP 200 with the
sample `bids.json` served (9 entries) in live mode ✅ and the sample
fallback engaging when the file is absent ✅. No real bid data remains in
the repo; the live file is a drop-in only.

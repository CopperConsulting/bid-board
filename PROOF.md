# Proof — Bid Board (Vue 3 + Vite) — sample-data scrub

Scrubbed and re-verified Wed Dec 10, 2026 (America/Chicago). Node v24.22.1,
npm 10.9.4. Working directory: `~/workspace/portfolio-scrub/bid-board/`

What changed in this retrofit: new `src/liveBids.js` (fetch `bids.json` from
`public/`, normalise the ops shape, fall back to bundled sample data on any
failure), `src/App.vue` (live/sample badge, kind + notes columns, "—" value
for live rows that carry no dollar value), new
`test/load-live-bids.test.mjs` (loader tests against the real ops file),
`npm test` script, empty `public/` drop-in folder, and `.gitignore`
(`node_modules`, `dist`, `public/bids.json`). Nothing was pushed to GitHub.
The owner's personal name appears nowhere in the app, README, tests, or
(verified by grep in §5).

## 1. `npm test` — loader tests against the SAMPLE ops fixture

Command: `npm test` (`node --test test/load-live-bids.test.mjs`).
The tests read `~/workspace/ops-seed/app/cli/data/bids.json` directly and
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

4 packages are looking for funding
  run `npm fund` for details
```

Exit code: 0. (Dependencies were already installed from the earlier build;
this run added 1 package.)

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
Vue bids.json HTTP 200
served bids.json entries: 9
first: 1000000005 | Sample Bulk Road Salt, 400 tons Grade 1
JS asset: index-BzHxw7FB.js
Vue JS asset HTTP 200
LIVE DATA
SAMPLE DATA (offline demo)
```

The preview served the 9-entry sample file at `/bids.json`, and the built
JS bundle contains both badge strings (`LIVE DATA` for live mode,
`SAMPLE DATA (offline demo)` for fallback). The sample bid id
`1000000005` does **not** appear in the JS bundle (grep count 0) — data
app only through `bids.json`, never through bundled code.

Preview server log:

```
> copper-bid-board@1.0.0 preview
> vite preview --port 4173 --strictPort

  ➜  Local:   http://localhost:4173/
  ➜  Network: use --host to expose
```

The preview server was stopped after the check (no vite processes remain,
port 4173 free).

## 4. Fallback check — preview WITHOUT `bids.json`

`public/bids.json` was removed and the app rebuilt (see §5). Previewed again
on port 4173:

```
Vue page (no bids.json) HTTP 200
```

Note: with the file absent, `curl http://localhost:4173/bids.json` returns
HTTP 200 serving the SPA fallback `index.html` — Vite preview serves the
app shell for unknown paths. The loader still falls back correctly because
`fetch(...).json()` throws on that HTML; this exact case is covered by the
"falls back to sample data when bids.json is not JSON (SPA fallback HTML)"
test in §1, which passes. The preview server was stopped after the check
(port 4173 free, no vite processes remain).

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

## Result

`npm test` ✅ (7/7 against the bundled sample fixture), `npm install` ✅,
`npm run build` ✅ (live build with the sample `bids.json` present and
final build without it), preview serves the built app at HTTP 200 with the
sample `bids.json` served (9 entries) in live mode ✅ and the sample
fallback engaging when the file is absent ✅. No real bid data remains in
file is a drop-in only.

## 6. Container sweep — carried forward from Dec 6, 2026 (unchanged)

Standing owner rules applied: (1) no Ollama default, (2) Docker or Podman
by default. Node v24.22.1, npm 10.9.4 (same as above).

### Rule 1 — Ollama audit: none

Grep of the whole clone (excluding `.git`, `node_modules`, `dist`) for
`ollama` / `11434` / `localhost`: zero `ollama` or `11434` matches. The
only `localhost` matches are the dev/preview URLs already documented in
the README and in this proof file (`localhost:5173`, `localhost:4173`).
by default. The app has **no AI at all** — no backend, no external
services, no AI dependency in `package.json`. `Dockerfile` (multi-stage:

### Rule 2 — Dockerfile added

New files: `Dockerfile`, `.dockerignore`.

- `Dockerfile` (multi-stage): `node:20-alpine` build stage
  (`npm ci`, `npm run build`), then a `node:20-alpine` serve stage
  (`serve@14`, `serve -s dist -l 8080`), `EXPOSE 8080`. The same file
  serves both Docker and Podman.
(`node_modules`, `dist`, `.git`, `public/bids.json`) are unchanged by
  the live ops file is never baked into the image; live data in a
  container is a read-only runtime mount
  (`-v "$PWD/public/bids.json:/app/dist/bids.json:ro"`).
- No secrets, keys, or credentials in any file or in the image.
- README updated: container commands first (Docker and Podman build/run,
  open `http://localhost:8080`), native toolchain second as the
  alternative. The stale "Future repo / nothing has been pushed" section
  was corrected to point at the live repo (pushed Dec 6, 2026). No other
  verified facts changed. No `compose.yaml` — single static frontend.

### Re-verification (native)

Command: `npm install && npm run build && npm test`

```
up to date in 3s

> copper-bid-board@1.0.0 build
> vite build
vite v5.4.21 building for production...
transforming...
✓ 14 modules transformed.
dist/index.html                  0.42 kB │ gzip:  0.29 kB
dist/assets/index-B0xaIwNK.css   1.64 kB │ gzip:  0.58 kB
dist/assets/index-BzHxw7FB.js   74.96 kB │ gzip: 29.56 kB
✓ built in 9.98s

✔ real ops file: 168 entries, all normalise
✔ loadBids returns live mode when fetch serves the real ops file
✔ loadBids falls back to sample data on HTTP 404
✔ loadBids falls back to sample data on network error
✔ loadBids falls back to sample data when the file has no usable bids
✔ loadBids falls back to sample data when bids.json is not JSON (SPA fallback HTML)
✔ normalizeOpsBid drops unusable entries
ℹ tests 7
ℹ pass 7
ℹ fail 0
```

Exit code: 0. `npm install` ✅ (up to date), `npm run build` ✅,
`npm test` ✅ (7/7).

### Image build: NOT verified — no container engine on this machine

`which docker podman` returned nothing (exit 1). No Docker or Podman
engine is installed here, and no engine was installed for this scrub.
The image was **not** built and is **not** build-verified; the
`Dockerfile` is verified only by reading. Build it on a machine with an
`serve -s dist -l 8080` matches the `dist/` output of `npm run build`).
engine before claiming it works:

```bash
docker build -t bid-board .   # or: podman build -t bid-board .
```

### Scrub check

The changed/new files (`Dockerfile`, `.dockerignore`, `README.md`,
`PROOF.md`) were grepped for the owner's personal name, phones, and
business identifiers (DUNS/UEI): zero matches. The owner's personal name
appears nowhere in the repo files or the push.

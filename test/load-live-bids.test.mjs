// Loader test — exercises src/liveBids.js against the bundled SAMPLE ops
// file at ~/workspace/ops-seed/app/cli/data/bids.json.
// Dec 7, 2026 ops snapshot: 56 entries (ops commit a1b2c3d). The test
// data is in this repo. The test reads the fixture's actual entry count
// instead of pinning a number; it pins the first entry verbatim and the
// key bids below, so a wrong/stale fixture still fails.
// Run: npm test
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { normalizeOpsBid, normalizeOpsBids, loadBids, LIVE_BIDS_URL } from '../src/liveBids.js'

const OPS_FILE = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../../ops-seed/app/cli/data/bids.json',
)

async function readOps() {
  return JSON.parse(await readFile(OPS_FILE, 'utf8'))
}

test('sample ops fixture: every entry normalises', async () => {
  const raw = await readOps()
  assert.ok(raw.length > 0, 'ops fixture must hold at least one entry')
  const bids = normalizeOpsBids(raw)
  assert.equal(bids.length, raw.length, 'every ops entry must normalise')
  // Key sample bids must be present — guards against a wrong/stale fixture.
  const ids = new Set(bids.map((b) => b.id))
  assert.ok(ids.has('1000000006'), 'sample lighting bid must be present')
  assert.ok(ids.has('1000000008'), 'sample biosolids bid must be present')
  assert.ok(ids.has('1000000009'), 'sample grass bid must be present')
  // Spot-check the first entry against the fixture, verbatim.
  assert.equal(bids[0].id, '1000000005')
  assert.equal(bids[0].title, 'Sample Bulk Road Salt, 400 tons Grade 1')
  assert.equal(bids[0].agency, 'Sample State Procurement Office')
  assert.equal(bids[0].dueDate, '2027-01-12')
  assert.equal(bids[0].status, 'closed-unknown')
  assert.equal(bids[0].kind, 'supplies-resell')
  // Ops data has no dollar value: the loader must not invent one.
  assert.ok(bids.every((b) => b.value === null))
  assert.ok(bids.every((b) => b.id && b.title && /^\d{4}-\d{2}-\d{2}$/.test(b.dueDate)))
  const statuses = new Set(bids.map((b) => b.status))
  assert.ok(statuses.has('target') && statuses.has('open') && statuses.has('no-go'))
})

test('loadBids returns live mode when fetch serves the sample ops fixture', async () => {
  const raw = await readOps()
  const stubFetch = async (url) => {
    assert.equal(url, LIVE_BIDS_URL)
    return { ok: true, status: 200, json: async () => raw }
  }
  const result = await loadBids(stubFetch)
  assert.equal(result.mode, 'live')
  assert.equal(result.bids.length, raw.length)
})

test('loadBids falls back to sample data on HTTP 404', async () => {
  const result = await loadBids(async () => ({ ok: false, status: 404 }))
  assert.equal(result.mode, 'sample')
  assert.equal(result.bids.length, 8)
  assert.equal(result.bids[0].id, 'SMP-1001')
})

test('loadBids falls back to sample data on network error', async () => {
  const result = await loadBids(async () => {
    throw new Error('network down')
  })
  assert.equal(result.mode, 'sample')
  assert.equal(result.bids.length, 8)
})

test('loadBids falls back to sample data when the file has no usable bids', async () => {
  const result = await loadBids(async () => ({ ok: true, status: 200, json: async () => [] }))
  assert.equal(result.mode, 'sample')
})

test('loadBids falls back to sample data when bids.json is not JSON (SPA fallback HTML)', async () => {
  // When bids.json is absent, Vite preview serves index.html for the path
  // with HTTP 200, so fetch succeeds but .json() throws. The loader must
  // still fall back to sample data instead of crashing.
  const result = await loadBids(async () => ({
    ok: true,
    status: 200,
    json: async () => {
      throw new SyntaxError('Unexpected token < in JSON')
    },
  }))
  assert.equal(result.mode, 'sample')
  assert.equal(result.bids.length, 8)
})

test('normalizeOpsBid drops unusable entries', () => {
  assert.equal(normalizeOpsBid(null), null)
  assert.equal(normalizeOpsBid({ id: 'X' }), null) // no title/due
  assert.equal(normalizeOpsBid({ id: 'X', title: 'T', due: 'not-a-date' }), null)
  assert.equal(normalizeOpsBid({ id: 'X', title: 'T', due: '2027-02-10T14:00:00-06:00' }).dueDate, '2027-02-10')
})

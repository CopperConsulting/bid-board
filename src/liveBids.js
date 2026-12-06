// Live-bid loader for the Bid Board.
//
// Business-tool behaviour: at startup the app tries to fetch `bids.json`
// (the synced ops bid file, in the ops shape) from the app's public
// directory. On success it shows those live entries; on any failure
// (missing file, bad HTTP status, bad JSON, zero usable entries) it falls
// back to the bundled sample data, clearly labelled as a demo.
//
// The ops file is NEVER bundled: the agency drops the synced
// `~/workspace/ops-seed/app/cli/data/bids.json` into this app's `public/`
// folder as `bids.json` to go live. `public/bids.json` is git-ignored.
//
// Ops entry shape (one per bid):
//   { agency, due (RFC3339, e.g. "2026-12-08T14:00:00-06:00"), file, id,
//     kind, notes, status, title, optional priority }
// The ops file has no dollar value, so live entries show no value
// (value: null) rather than an invented one.
import { SAMPLE_BIDS } from './sampleBids.js'

export const LIVE_BIDS_URL = 'bids.json'

/**
 * Normalise one ops entry to the board's display shape.
 * Returns null for entries that cannot be shown (missing id/title/due,
 * or a due date that is not a YYYY-MM-DD date).
 */
export function normalizeOpsBid(entry) {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return null
  const { id, title, agency, due, status } = entry
  if (!id || !title || !due) return null
  // Take the calendar date straight from the RFC3339 string. Converting
  // through `new Date()` would shift the day across timezones.
  const dueDate = String(due).slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) return null
  return {
    id: String(id),
    title: String(title),
    agency: agency ? String(agency) : 'Unknown agency',
    status: status ? String(status) : 'open',
    dueDate,
    value: null, // ops data carries no dollar value; never invent one
    kind: entry.kind ? String(entry.kind) : '',
    notes: entry.notes ? String(entry.notes) : '',
    file: entry.file ? String(entry.file) : '',
    priority: entry.priority ?? null,
  }
}

/** Normalise a whole ops file; drops unusable entries. */
export function normalizeOpsBids(data) {
  if (!Array.isArray(data)) return []
  return data.map(normalizeOpsBid).filter(Boolean)
}

/**
 * Load bids. `fetchFn` defaults to the global fetch and is injectable
 * so the loader can be tested without a server.
 * Returns { mode: 'live' | 'sample', bids }.
 */
export async function loadBids(fetchFn = globalThis.fetch) {
  try {
    const res = await fetchFn(LIVE_BIDS_URL, { cache: 'no-store' })
    if (!res || !res.ok) throw new Error(`bids.json HTTP ${res?.status}`)
    const bids = normalizeOpsBids(await res.json())
    if (!bids.length) throw new Error('bids.json contained no usable bids')
    return { mode: 'live', bids }
  } catch {
    return { mode: 'sample', bids: SAMPLE_BIDS }
  }
}

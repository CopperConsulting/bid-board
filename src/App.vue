<template>
  <main class="board">
    <header>
      <h1>Bid Board</h1>
      <p class="sub">Copper Consulting Agency &mdash; Baton Rouge, LA</p>
      <p v-if="loading" class="loading-note">Loading bids&hellip;</p>
      <p v-else-if="mode === 'live'" class="live-note">LIVE DATA &mdash; {{ bids.length }} bids from the synced ops bid file</p>
      <p v-else class="sample-note">SAMPLE DATA (offline demo) &mdash; illustrative bids, not real opportunities or past work. Drop the synced ops bids.json into public/ as bids.json to go live.</p>
    </header>

    <section class="controls">
      <label>
        Search
        <input v-model="query" type="search" placeholder="Keyword, e.g. salt or janitorial" />
      </label>
      <label>
        Status
        <select v-model="statusFilter">
          <option value="">All statuses</option>
          <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
        </select>
      </label>
      <label>
        Agency
        <select v-model="agencyFilter">
          <option value="">All agencies</option>
          <option v-for="a in agencies" :key="a" :value="a">{{ a }}</option>
        </select>
      </label>
      <label>
        Sort by due date
        <select v-model="sortDir">
          <option value="asc">Soonest first</option>
          <option value="desc">Latest first</option>
        </select>
      </label>
    </section>

    <p class="count">{{ filteredBids.length }} of {{ bids.length }} {{ mode === 'live' ? 'live' : 'sample' }} bids shown</p>

    <table v-if="filteredBids.length">
      <thead>
        <tr><th>Bid</th><th>Title</th><th>Agency</th><th>Status</th><th>Due date</th><th>Kind</th><th>Value</th></tr>
      </thead>
      <tbody>
        <tr v-for="bid in filteredBids" :key="bid.id">
          <td>{{ bid.id }}</td>
          <td>
            {{ bid.title }}
            <small v-if="bid.notes" class="notes">{{ bid.notes }}</small>
          </td>
          <td>{{ bid.agency }}</td>
          <td><span class="badge" :class="badgeClass(bid.status)">{{ bid.status }}</span></td>
          <td>{{ bid.dueDate }}</td>
          <td>{{ bid.kind || '&mdash;' }}</td>
          <td>{{ bid.value == null ? '&mdash;' : '$' + bid.value.toLocaleString() }}</td>
        </tr>
      </tbody>
    </table>
    <p v-else class="empty">No {{ mode === 'live' ? 'live' : 'sample' }} bids match those filters.</p>
    <p class="foot-note">Business tool: this board lists bids for review only. It never submits a bid.</p>
  </main>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { SAMPLE_BIDS } from './sampleBids.js'
import { loadBids } from './liveBids.js'

const bids = ref(SAMPLE_BIDS)
const mode = ref('sample')
const loading = ref(true)
const query = ref('')
const statusFilter = ref('')
const agencyFilter = ref('')
const sortDir = ref('asc')

onMounted(async () => {
  const result = await loadBids()
  bids.value = result.bids
  mode.value = result.mode
  loading.value = false
})

function badgeClass(status) {
  return String(status).toLowerCase().replace(/[^a-z0-9]+/g, '-')
}

const statuses = computed(() => [...new Set(bids.value.map(b => b.status))])
const agencies = computed(() => [...new Set(bids.value.map(b => b.agency))])

const filteredBids = computed(() => {
  const q = query.value.trim().toLowerCase()
  const list = bids.value.filter(b => {
    const matchesQuery = !q || `${b.id} ${b.title} ${b.agency} ${b.kind || ''}`.toLowerCase().includes(q)
    const matchesStatus = !statusFilter.value || b.status === statusFilter.value
    const matchesAgency = !agencyFilter.value || b.agency === agencyFilter.value
    return matchesQuery && matchesStatus && matchesAgency
  })
  return list.sort((a, b) =>
    sortDir.value === 'asc'
      ? a.dueDate.localeCompare(b.dueDate)
      : b.dueDate.localeCompare(a.dueDate)
  )
})
</script>

<style scoped>
.board { max-width: 960px; margin: 0 auto; padding: 2rem 1rem; font-family: system-ui, sans-serif; color: #1a1a1a; }
.sub { color: #555; margin: 0.2rem 0; }
.live-note { background: #d9f2d9; border: 1px solid #1a7a1a; padding: 0.5rem 0.75rem; border-radius: 6px; font-weight: 600; }
.sample-note { background: #fff8e1; border: 1px solid #e6c200; padding: 0.5rem 0.75rem; border-radius: 6px; }
.loading-note { color: #555; }
.controls { display: flex; flex-wrap: wrap; gap: 1rem; margin: 1.5rem 0 0.5rem; }
.controls label { display: flex; flex-direction: column; gap: 0.25rem; font-weight: 600; font-size: 0.9rem; }
.controls input, .controls select { padding: 0.5rem; border: 1px solid #999; border-radius: 6px; font-size: 1rem; }
.count { color: #555; }
table { width: 100%; border-collapse: collapse; margin-top: 0.5rem; }
th, td { text-align: left; padding: 0.6rem; border-bottom: 1px solid #ddd; vertical-align: top; }
.notes { display: block; color: #555; font-size: 0.85rem; margin-top: 0.25rem; }
.badge { padding: 0.15rem 0.5rem; border-radius: 999px; font-size: 0.85rem; }
.badge.open { background: #d9f2d9; }
.badge.target { background: #d9f2d9; }
.badge.watch { background: #fff3cd; }
.badge.sub-only { background: #e0e7ff; }
.badge.no-go { background: #f8d7da; }
.badge.closed, .badge.closed-unknown { background: #e5e5e5; }
.empty { color: #555; }
.foot-note { color: #555; font-size: 0.9rem; margin-top: 1rem; }
</style>

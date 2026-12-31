// Run once per Node process. Peak RSS includes the runtime and imported modules.
import {createHash} from 'node:crypto'
import {performance} from 'node:perf_hooks'
import {players} from '../b8/run.mjs'
import {planRange} from './batches.mjs'
import {openMeasurement} from './checkpoints.mjs'
import {summarizeParts} from './summary.mjs'

const [directory, size] = process.argv.slice(2)
const plan = planRange(10_001, 10_200, Number(size))
const started = performance.now()
const store = openMeasurement({directory, id: 'hydra-d3-measure', plan})
let reused = 0

function* measured() {
  for (const chunk of store.resume()) {
    if (chunk.reused) reused++
    yield chunk
  }
}

const report = summarizeParts(plan, measured())
const elapsedMs = performance.now() - started
const peakMiB = process.resourceUsage().maxRSS / 1024
const summarySha256 = createHash('sha256').update(JSON.stringify(report)).digest('hex')
console.log(JSON.stringify({
  plan, reused, deals: report.deals, fights: report.deals * players.length,
  elapsedMs: Math.round(elapsedMs), peakMiB: Number(peakMiB.toFixed(2)), summarySha256
}))

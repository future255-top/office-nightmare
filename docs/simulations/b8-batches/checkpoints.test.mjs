import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {planRange, parts, runPart, checkCoverage} from './batches.mjs'
import {openMeasurement} from './checkpoints.mjs'

const plan = planRange(45, 49, 2)
const [first, second, last] = parts(plan)
const original = runPart(plan, first)

function temp(t) {
  const directory = fs.mkdtempSync(join(tmpdir(), 'b8-d2-'))
  t.after(() => fs.rmSync(directory, {recursive: true, force: true}))
  return {directory, id: 'hydra-test', plan}
}

const file = (config, part = first) => join(config.directory, 'part-' + part.first + '-' + part.last + '.json')
const read = path => fs.readFileSync(path, 'utf8')

// Independent encoding for tests that deliberately change a result AND its digest.
function rewrite(text, change) {
  const {data} = JSON.parse(text)
  change(data)
  const sha256 = createHash('sha256').update(JSON.stringify(data)).digest('hex')
  return JSON.stringify({data, sha256}) + '\n'
}

test('require an explicit directory outside the sources and a nonempty measurement id', t => {
  const config = temp(t)
  for (const directory of [undefined, '', './relative', import.meta.dirname]) {
    assert.throws(() => openMeasurement({...config, directory}), /directory|inside project/i)
  }
  assert.throws(() => openMeasurement({...config, id: ' '}), /measurement id/)
  const alias = join(config.directory, 'alias')
  fs.symlinkSync(import.meta.dirname, alias, 'dir')
  assert.throws(() => openMeasurement({...config, directory: alias}), /inside project/)
  assert.throws(() => openMeasurement(config), /Unexpected entry/)
})

test('resume fills only gaps, in either order, and yields each original row once', t => {
  const config = temp(t)
  const store = openMeasurement(config)
  assert.equal(store.load(first), null)
  const middle = runPart(plan, second)
  assert.equal(store.save(second, middle), true)
  const saved = fs.statSync(file(config, second), {bigint: true})
  const restored = [...openMeasurement(config).resume({reverse: true})]
  assert.deepEqual(restored.map(p => p.reused), [false, true, false])
  assert.deepEqual(restored.map(p => p.part), [last, second, first])
  assert.deepEqual(restored[1].rows, middle)
  assert.deepEqual(restored[2].rows, original)
  assert.deepEqual(checkCoverage(plan, restored.map(p => p.part)), {parts: 3, deals: 5, fights: 30})
  const again = [...openMeasurement(config).resume()]
  assert.ok(again.every(p => p.reused))
  assert.deepEqual(again.map(p => p.rows), restored.toReversed().map(p => p.rows))
  assert.equal(fs.statSync(file(config, second), {bigint: true}).mtimeNs, saved.mtimeNs)
})

for (const stage of ['before', 'after']) {
  test('stop a process immediately ' + stage + ' the atomic publication of a part', t => {
    const config = temp(t)
    openMeasurement(config)
    // Only the child intercepts linkSync. Exit without running cleanup.
    const script = `
      import fs from 'node:fs'
      import {openMeasurement} from './checkpoints.mjs'
      const link = fs.linkSync
      fs.linkSync = (src, dest) => {
        if (dest !== ${JSON.stringify(file(config))}) return link(src, dest)
        if ('${stage}' === 'after') link(src, dest)
        process.exit(77)
      }
      openMeasurement(${JSON.stringify(config)}).resume().next()
    `
    const child = spawnSync(process.execPath, ['--input-type=module', '-e', script],
      {cwd: import.meta.dirname, encoding: 'utf8', timeout: 15_000})
    assert.equal(child.status, 77, child.stderr)
    assert.equal(fs.existsSync(file(config)), stage === 'after')
    assert.ok(fs.readdirSync(config.directory).some(name => name.startsWith('.pending-')))
    const resumed = openMeasurement(config).resume().next().value
    assert.equal(resumed.reused, stage === 'after')
    assert.deepEqual(resumed.rows, original)
    assert.deepEqual(openMeasurement(config).load(first), original)
  })
}

test('a repeated import is idempotent and a conflicting writer cannot replace committed data', t => {
  const config = temp(t)
  const a = openMeasurement(config), b = openMeasurement(config)
  assert.equal(a.save(first, original), true)
  const before = read(file(config))
  assert.equal(b.save(first, structuredClone(original)), false)
  const conflict = structuredClone(original)
  conflict[0].expert.search.previews++
  assert.throws(() => b.save(first, conflict), /Conflicting results/)
  assert.equal(read(file(config)), before)
  assert.equal(fs.readdirSync(config.directory).length, 2)
})

test('reject a different measurement, an incompatible partition or a missing header', t => {
  const config = temp(t)
  const store = openMeasurement(config)
  store.save(first, original)
  const before = read(file(config))
  assert.throws(() => openMeasurement({...config, id: 'other'}), /Mismatched id/)
  assert.throws(() => openMeasurement({...config, plan: planRange(45, 50, 2)}), /Mismatched plan/)
  assert.throws(() => openMeasurement({...config, plan: planRange(45, 49, 1)}), /Overlapping/)
  fs.unlinkSync(join(config.directory, 'measurement.json'))
  assert.throws(() => openMeasurement(config), /Missing measurement/)
  assert.throws(() => store.save(first, original), /Missing or invalid measurement/)
  assert.equal(read(file(config)), before)
})

test('truncated JSON and wrong digests block both resume and replacement', t => {
  const config = temp(t)
  const store = openMeasurement(config)
  store.save(first, original)
  const path = file(config), good = read(path)
  for (const [bad, pattern] of [[good.slice(0, -12), /Invalid JSON/],
    [good.replace('"elixir"', '"other"'), /Checksum mismatch/]]) {
    fs.writeFileSync(path, bad)
    assert.throws(() => openMeasurement(config).resume().next(), pattern)
    assert.throws(() => store.save(first, original), pattern)
    assert.equal(read(path), bad)
  }
})

test('never follow or overwrite a link at the destination', t => {
  const config = temp(t)
  const store = openMeasurement(config)
  const target = join(config.directory, 'measurement.json')
  const before = read(target)
  fs.symlinkSync(target, file(config))
  assert.throws(() => store.load(first), /regular file/)
  assert.throws(() => store.save(first, original), /regular file/)
  assert.equal(read(target), before)
})

test('reject incompatible versions, identity and ranges even with a matching checksum', t => {
  const config = temp(t)
  const store = openMeasurement(config)
  store.save(first, original)
  const path = file(config), good = read(path)
  for (const [change, pattern] of [
    [d => d.measurement.format = 'future', /Mismatched format/],
    [d => d.measurement.rules = 'future', /Mismatched rules/],
    [d => d.measurement.strategies[0].version = 'future', /Mismatched strategies/],
    [d => d.measurement.strategies.reverse(), /Mismatched strategies/],
    [d => d.measurement.id = 'foreign', /Mismatched id/],
    [d => d.measurement.rescue = 'other', /Mismatched rescue/],
    [d => d.measurement.plan.size++, /Mismatched plan/],
    [d => d.part = second, /Mismatched part/],
    [d => d.rows.pop(), /Wrong deal count/],
    [d => d.rows.reverse(), /Expected seed 45/],
    [d => d.rows[1] = d.rows[0], /Expected seed 46/],
    [d => delete d.rows[0].attacker, /strategy set on seed 45/],
    [d => d.rows[0].unknown = {}, /strategy set on seed 45/]
  ]) {
    const bad = rewrite(good, change)
    fs.writeFileSync(path, bad)
    assert.throws(() => store.load(first), pattern)
    assert.equal(read(path), bad)
  }
})

test('replay rejects altered health, hands, outcomes, metadata, prefixes and illegal moves', t => {
  const config = temp(t)
  const store = openMeasurement(config)
  store.save(first, original)
  const path = file(config), good = read(path)
  for (const [change, pattern] of [
    [r => r.life[0]--, /Mismatched life/],
    [r => r.boss++, /Mismatched boss/],
    [r => r.turns++, /Mismatched turns/],
    [r => r.hand.reverse(), /Mismatched hand/],
    [r => r.outcome = 'loss', /Mismatched outcome/],
    [r => r.outcome = 'incomplete', /Incomplete run/],
    [r => r.version = 'other', /metadata/],
    [r => r.strategy = 'other', /metadata/],
    [r => r.record.seed++, /metadata/],
    [r => r.record.rules = 'other', /metadata/],
    [r => r.record.rescue = 'other', /metadata/],
    [r => r.record.moves.length = 1, /Unfinished replay/],
    [r => r.record.moves[0] = ['end'], /Invalid moves/],
    [r => r.record.moves[0] = ['unknown', 0], /Replay failed/],
    [r => r.record.moves[0][1] = -1, /Replay failed/],
    [r => delete r.search, /Invalid search counts/]
  ]) {
    const bad = rewrite(good, data => change(data.rows[0].expert))
    fs.writeFileSync(path, bad)
    assert.throws(() => store.resume().next(), error =>
      pattern.test(error.message) && /expert on seed 45/.test(error.message))
    assert.equal(read(path), bad)
  }
})

test('an unfinished or mislabelled import is rejected before publication', t => {
  const config = temp(t)
  const store = openMeasurement(config)
  const incomplete = structuredClone(original)
  incomplete[0].beginner.outcome = 'incomplete'
  assert.throws(() => store.save(first, incomplete), /Incomplete run/)
  assert.throws(() => store.save(second, original), /Expected seed 47/)
  assert.throws(() => store.save({...first, extra: true}, original), /Invalid part descriptor/)
  assert.throws(() => store.save({first: 45, last: 47}, original), /Overlapping/)
  assert.deepEqual(fs.readdirSync(config.directory), ['measurement.json'])
})

test('a failed short write never replaces a good part or publishes a new one', t => {
  const config = temp(t)
  const store = openMeasurement(config)
  store.save(first, original)
  const before = read(file(config))
  const middle = runPart(plan, second)
  const write = fs.writeFileSync
  const mock = t.mock.method(fs, 'writeFileSync', (fd, text) => {
    write(fd, text.slice(0, 20))
    throw Error('interrupted write')
  })
  try {
    assert.throws(() => store.save(first, original), /interrupted write/)
    assert.throws(() => store.save(second, middle), /interrupted write/)
  } finally {
    mock.mock.restore()
  }
  assert.equal(read(file(config)), before)
  assert.equal(store.load(second), null)
  assert.equal(fs.readdirSync(config.directory).length, 2)
})

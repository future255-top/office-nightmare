// D2 · Verify replay data without executing the strategy a second time.
import {createHash} from 'node:crypto'
import {isDeepStrictEqual as equal} from 'node:util'
import {replayHydra, rules} from '../b7-hydra.mjs'
import {players} from '../b8/run.mjs'

const strategies = Object.freeze(players.map(({id, version}) => Object.freeze({id, version})))
const keys = value => Object.keys(value ?? {}).sort()
const rowKeys = ['seed', ...players.map(p => p.id)].sort()
const checksum = data => createHash('sha256').update(JSON.stringify(data)).digest('hex')

export function identity(id, plan) {
  if (typeof id !== 'string' || !id.trim()) throw Error('Missing measurement id')
  return {format: 'B8/D2/1', rules, strategies, rescue: 'elixir', id, plan}
}

export function encode(data) {
  return JSON.stringify({data, sha256: checksum(data)}) + '\n'
}

export function decode(text, expected, label) {
  let envelope
  try {
    envelope = JSON.parse(text)
  } catch (cause) {
    throw new Error('Invalid JSON in ' + label, {cause})
  }
  if (!equal(keys(envelope), ['data', 'sha256']) || envelope.sha256 !== checksum(envelope.data)) {
    throw Error('Checksum mismatch in ' + label)
  }
  // Accept only the wire form we publish, including unambiguous object keys.
  if (JSON.stringify(envelope) + '\n' !== text) throw Error('Invalid encoding in ' + label)
  const {measurement} = envelope.data ?? {}
  for (const key of Object.keys(expected)) {
    if (!equal(measurement?.[key], expected[key])) throw Error('Mismatched ' + key + ' in ' + label)
  }
  if (!equal(measurement, expected)) throw Error('Invalid measurement in ' + label)
  return envelope.data
}

function verifyRun(run, player, seed) {
  const label = player.id + ' on seed ' + seed
  const record = run?.record
  if (run?.strategy !== player.id || run.version !== player.version ||
      record?.rules !== rules || record.rescue !== 'elixir' || record.seed !== seed) {
    throw Error('Mismatched run metadata for ' + label)
  }
  if (!['win', 'draw', 'loss'].includes(run.outcome) || Object.hasOwn(run, 'error')) {
    throw Error('Incomplete run for ' + label)
  }
  if (!Array.isArray(record.moves) || !record.moves.every(m => Array.isArray(m) && m.length === 2)) {
    throw Error('Invalid moves for ' + label)
  }
  if (player.plan && (!equal(keys(run.search), ['lines', 'peak', 'plans', 'previews']) ||
      !Object.values(run.search).every(x => Number.isSafeInteger(x) && x >= 0))) {
    throw Error('Invalid search counts for ' + label)
  }
  let replay
  try {
    replay = replayHydra(record)
  } catch (cause) {
    throw new Error('Replay failed for ' + label + ': ' + cause.message, {cause})
  }
  const {initial, final} = replay
  if (final.outcome === 'active') throw Error('Unfinished replay for ' + label)
  const expected = {
    strategy: player.id, version: player.version, record, hand: initial.heroes.hand,
    outcome: final.outcome, turns: final.heroes.turn,
    life: final.heroes.team.map(h => h.hp), boss: final.heroes.boss
  }
  if (player.plan) expected.search = run.search
  for (const field of Object.keys(expected)) {
    if (!equal(run[field], expected[field])) throw Error('Mismatched ' + field + ' for ' + label)
  }
  if (!equal(keys(run), keys(expected))) throw Error('Unexpected fields for ' + label)
}

export function verifyPart(data, part) {
  const label = part.first + '..' + part.last
  if (!equal(keys(data), ['measurement', 'part', 'rows']) || !equal(data.part, part)) {
    throw Error('Mismatched part ' + label)
  }
  const {rows} = data
  if (!Array.isArray(rows) || rows.length !== part.last - part.first + 1) {
    throw Error('Wrong deal count in ' + label)
  }
  for (const [i, row] of rows.entries()) {
    const seed = part.first + i
    if (row?.seed !== seed) throw Error('Expected seed ' + seed + ' in ' + label)
    if (!equal(keys(row), rowKeys)) throw Error('Wrong strategy set on seed ' + seed)
    for (const player of players) verifyRun(row[player.id], player, seed)
  }
  return rows
}

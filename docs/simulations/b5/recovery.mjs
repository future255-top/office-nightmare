// B5.2a · K2.9 uses pool indices. B1, B3 and the campaign keep permanent IDs.
// Only the final combat HP array follows the order of the three combat slots.
import {heroes, byId} from '../b1-heroes.mjs'
import {limit, victory} from '../k29-injury.mjs'

const starters = heroes.filter(h => h.availability.rescue === 0).map(h => h.id)
const maximum = id => byId.get(id).maxHp
const cap = (id, wound) => limit({max: maximum(id), wound})

export function initialHealth(reserves = []) {
  if (!Array.isArray(reserves)) throw new TypeError('Expected reserve IDs')
  const ids = [...starters, ...reserves]
  if (new Set(ids).size !== ids.length || !ids.every(id => byId.has(id))) {
    throw new TypeError('Duplicate or unknown hero')
  }
  return Object.fromEntries(ids.map(id => [id, {hp: maximum(id), wound: false, down: false}]))
}

export function validHealth(health, wins) {
  if (!health || typeof health !== 'object' || Array.isArray(health)) return false
  const ids = Object.keys(health)
  if (!starters.every(id => ids.includes(id)) ||
      wins.some(w => w.participants.some(id => !ids.includes(id)))) return false
  const lastParty = wins.at(-1)?.participants ?? []
  let fallen = 0
  for (const id of ids) {
    const row = health[id]
    if (!byId.has(id) || !row || typeof row !== 'object' || Array.isArray(row) ||
        Object.keys(row).length !== 3) return false
    const {hp, wound, down} = row
    if (typeof wound !== 'boolean' || typeof down !== 'boolean' ||
        !Number.isInteger(hp) || hp < 1 || hp > cap(id, wound)) return false
    if (wound && !wins.some(w => w.participants.includes(id))) return false
    if (down !== (wound && lastParty.includes(id))) return false
    if (down) fallen++
  }
  return fallen <= 2
}

// B3.1 accepts these two maps in begin(). B3.2 consumes state.health directly.
export function combatVitals(health) {
  const hp = {}, maxHp = {}
  for (const [id, row] of Object.entries(health)) {
    hp[id] = row.hp
    maxHp[id] = cap(id, row.wound)
  }
  return {hp, maxHp}
}

// Called only after validating the campaign and ruling out repeats.
// A fallen hero's HP are the recovery target before any emergency transfer.
export function recoverVictory(health, {boss, participants}, report) {
  if (!report || typeof report !== 'object' || Array.isArray(report) ||
      Object.keys(report).some(key => key !== 'life' && key !== 'rescued')) return null
  const {life, rescued} = report
  const ids = Object.keys(health)
  const party = participants.map(id => ids.indexOf(id))
  if (!Array.isArray(life) || life.length !== 3 || party.includes(-1)) return null
  for (const [slot, id] of participants.entries()) {
    const hp = life[slot]
    if (!Number.isInteger(hp) || hp < 0 || hp > cap(id, health[id].wound)) return null
  }
  if (!life.some(hp => hp > 0)) return null

  const unlocks = []
  if (rescued !== undefined) {
    if (!byId.has(rescued) || ids.includes(rescued)) return null
    unlocks.push(maximum(rescued))
  }
  const pool = ids.map(id => ({max: maximum(id), hp: health[id].hp, wound: health[id].wound}))
  const recovered = victory(boss, pool, party, life, unlocks)
  if (unlocks.length) ids.push(rescued)
  const next = Object.fromEntries(recovered.pool.map(({hp, wound}, i) =>
    [ids[i], {hp, wound, down: recovered.down.includes(i)}]))
  const changes = participants.map((id, i) => ({
    id, before: life[i], restored: next[id].hp - life[i], hp: next[id].hp,
    cap: limit(recovered.pool[party[i]])
  }))
  return {health: next, changes}
}

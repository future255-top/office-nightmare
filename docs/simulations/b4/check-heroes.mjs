// Optional handoff check. Supply the main agent's B3 directory explicitly.
// The standalone models and the B4 test suite do not import B3.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const ids = ['hydra', 'keeper', 'inbox', 'dashboard', 'query', 'sas', 'meeting',
  'auditor', 'hallucination', 'corporate']

export async function checkHeroes(directory) {
  if (!directory) throw new Error('Supply the directory containing the B3 modules')
  const load = name => import(pathToFileURL(resolve(directory, name + '.mjs')))
  const {trios} = await load('b3-parties')
  const {begin, endTurn, ultimate} = await load('b3-abilities')
  assert.equal(new Set(trios.map(row => [...row].sort().join(','))).size, 120)
  let base = 0, guarded = 0
  for (const id of ids) {
    const model = await import('./' + id + '.mjs')
    const boss = model[id].maxHp
    for (const group of trios) for (const first of group) {
      const [a, b] = group.filter(h => h !== first)
      for (const team of [[first, a, b], [first, b, a]]) for (let mask = 1; mask <= 7; mask++) {
        const living = team.filter((_, i) => mask & (1 << i))
        const hp = Object.fromEntries(team.filter(h => !living.includes(h)).map(h => [h, 0]))
        for (const guard of living.includes('aegis') ? [false, true] : [false]) {
          // A controlled opening snapshot. One dose is already queued. Both
          // engines start with the same shields and compute damage separately.
          const heroes = begin(team, {hp, boss, maxBoss: boss, charge: 6, fire: [4]})
          const life = heroes.team.map(h => h.hp)
          let s = model.start ? model.start(life) : {turn: 1, life, boss, before: boss, ward: 0}
          heroes.ward = s.ward
          if (id === 'inbox') s.openingHand = []
          if (id === 'hallucination') {
            s = model.identify({...s, openingHand: [], layout: 0}, []).after
          }
          const ready = guard ? ultimate(heroes, 'aegis') : heroes
          const effects = {tick: living.includes('ember') ? 5 : 4, reflectCap: guard ? 8 : 0,
            lastActor: guard ? team.indexOf('aegis') : null}
          s.sh = ready.team.map(h => h.shield)
          const plan = model.intent(s, effects)
          const incoming = Object.fromEntries(plan.target.map(i => [team[i], plan.forces[i]]))
          const result = model.resolve(s, effects)
          const other = endTurn(ready, incoming)
          const label = [id, ...team, mask, guard].join('/')
          assert.deepEqual(result.after.life, other.team.map(h => h.hp), label)
          assert.equal(result.after.boss, other.boss, label)
          // Colossus replenishes the ward after impact. Compare before that.
          assert.equal(result.wardAtImpact ?? result.after.ward, other.ward, label)
          assert.equal(result.after.turn, other.turn, label)
          if (guard) guarded++
          else base++
        }
      }
    }
  }
  assert.deepEqual([base, guarded], [50400, 8640])
  return {base, guarded, total: base + guarded}
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  console.log(await checkHeroes(process.argv[2]))
}

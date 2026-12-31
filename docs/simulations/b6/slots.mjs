// B6.1l · Compare preparation rules without changing the campaign ledger.
import {bossIds, fragmentSlot} from './fragments.mjs'

// Shared by preparation and combat. Ownership of Corporate is checked separately.
export function checkReturn(ledger, encounter) {
  if (encounter?.mode !== 'challenge' || encounter.campaignId !== ledger.campaignId ||
      !ledger.owned.includes(encounter.bossId) || typeof encounter.battleId !== 'string' ||
      !encounter.battleId || encounter.battleId.trim() !== encounter.battleId) {
    throw new RangeError('Expected a challenge return to a defeated boss')
  }
}

// Capacity and any challenge return come from the simulator, never the player.
function rules(plan) {
  if (![1, 2, 3].includes(plan?.capacity)) throw new RangeError('Invalid slot capacity')
  const {ledger, capacity, encounter} = plan
  const {unlocked, options, equipped} = fragmentSlot(ledger)
  if (encounter !== undefined) checkReturn(ledger, encounter)
  const eligible = bossIds.filter(id => options.includes(id) &&
    (id !== 'corporate' || encounter !== undefined))
  return {campaignId: ledger.campaignId, capacity, unlocked, eligible, equipped}
}

// Each non-empty subset once, regardless of acquisition or click order.
export function fragmentLoadouts(plan) {
  const {eligible, capacity} = rules(plan)
  const result = []
  function extend(prefix, start) {
    for (let i = start; i < eligible.length; i++) {
      const selected = [...prefix, eligible[i]]
      result.push(selected)
      if (selected.length < capacity) extend(selected, i + 1)
    }
  }
  extend([], 0)
  return result
}

function rejection({capacity, unlocked, eligible}, selected) {
  if (!Array.isArray(selected)) throw new RangeError('Expected fragment IDs')
  if (selected.length > capacity) return 'over-capacity'
  for (const id of selected) {
    if (!bossIds.includes(id)) throw new RangeError('Unknown fragment ID')
  }
  if (!selected.length) return null
  if (!unlocked) return 'locked'
  if (new Set(selected).size !== selected.length) return 'duplicate'
  if (!selected.every(id => eligible.includes(id))) return 'unavailable'
  return null
}

function snapshot({campaignId, capacity, eligible}, selected) {
  return {campaignId, capacity, selected: eligible.filter(id => selected.includes(id))}
}

// Import a legacy choice only at the start of an experiment, never on restore.
export function initialLoadout(plan) {
  const config = rules(plan)
  const selected = config.equipped === null ? [] : [config.equipped]
  if (rejection(config, selected)) throw new RangeError('Unavailable legacy fragment')
  return snapshot(config, selected)
}

function read(config, saved) {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved) ||
      Object.keys(saved).length !== 3 ||
      !['campaignId', 'capacity', 'selected'].every(key => Object.hasOwn(saved, key)) ||
      saved.campaignId !== config.campaignId || saved.capacity !== config.capacity ||
      rejection(config, saved.selected)) {
    throw new RangeError('Invalid saved loadout')
  }
  return snapshot(config, saved.selected)
}

export function restoreLoadout(plan, saved) {
  return read(rules(plan), saved)
}

// Atomic replacement. A rejected request leaves every previous slot intact.
export function equipLoadout(plan, saved, choice, phase) {
  const config = rules(plan)
  const after = read(config, saved)
  if (!['before-battle', 'active', 'finished'].includes(phase) ||
      !choice || typeof choice !== 'object' || Array.isArray(choice) ||
      !Object.hasOwn(choice, 'campaignId') || typeof choice.campaignId !== 'string' || !choice.campaignId ||
      choice.campaignId.trim() !== choice.campaignId || !Object.hasOwn(choice, 'selected')) {
    throw new RangeError('Invalid preparation request')
  }
  const skip = reason => ({after, reason})
  if (choice.campaignId !== config.campaignId) return skip('foreign-campaign')
  if (choice.battleId !== plan.encounter?.battleId) return skip('wrong-battle')
  if (phase !== 'before-battle') return skip('not-before-battle')
  const reason = rejection(config, choice.selected)
  if (reason) return skip(reason)
  const next = snapshot(config, choice.selected)
  if (next.selected.length === after.selected.length &&
      next.selected.every((id, i) => id === after.selected[i])) return skip('already-equipped')
  return {after: next, reason: next.selected.length ? 'equipped' : 'cleared'}
}

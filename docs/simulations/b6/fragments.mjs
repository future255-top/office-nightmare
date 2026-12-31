// B6.1a · One entry per first win, in the order earned within one campaign.
export const bossIds = Object.freeze([
  'hydra', 'keeper', 'inbox', 'dashboard', 'query',
  'sas', 'meeting', 'auditor', 'hallucination', 'corporate'
])

function checkCampaign(id) {
  if (typeof id !== 'string' || !id || id !== id.trim()) {
    throw new RangeError('Invalid campaignId')
  }
}

function checkBoss(id) {
  if (!bossIds.includes(id)) throw new RangeError('Unknown bossId')
}

function requireFields(value, fields) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      !fields.every(key => Object.hasOwn(value, key))) {
    throw new RangeError('Expected object with ' + fields.join(', '))
  }
}

// Only for a new campaign. Never replace a failed restore with empty ownership.
export function createFragments(campaignId) {
  checkCampaign(campaignId)
  return {campaignId, owned: []}
}

// B6.1a saves have no equipped field. Ownership of Keeper is the unlock,
// so neither a counter nor a separate flag can drift on replay or restore.
function copyState(state) {
  requireFields(state, ['campaignId', 'owned'])
  checkCampaign(state.campaignId)
  const {owned} = state
  const selected = Object.hasOwn(state, 'equipped')
  if (Object.keys(state).length !== (selected ? 3 : 2) ||
      !Array.isArray(owned) || owned.length > bossIds.length) {
    throw new RangeError('Invalid fragment state')
  }
  for (const id of owned) checkBoss(id)
  if (new Set(owned).size !== owned.length) throw new RangeError('Duplicate fragment')
  if (selected && (!owned.includes('keeper') || !owned.includes(state.equipped))) {
    throw new RangeError('Invalid equipped fragment')
  }
  return {...state, owned: [...owned]}
}

// Accept the B6 slice and the resolved outcome. HP alone cannot distinguish
// victory from simultaneous defeat. The caller commits "after" before replay.
export function awardFragment(state, event) {
  const after = copyState(state)
  requireFields(event, ['campaignId', 'bossId', 'confirmed', 'outcome'])
  const {campaignId, bossId, confirmed, outcome} = event
  checkCampaign(campaignId)
  checkBoss(bossId)
  if (typeof confirmed !== 'boolean' || !['active', 'win', 'loss', 'draw'].includes(outcome)) {
    throw new RangeError('Invalid battle result')
  }

  const skip = reason => ({after, granted: null, reason})
  if (campaignId !== state.campaignId) return skip('foreign-campaign')
  if (!confirmed) return skip('preview')
  if (outcome !== 'win') return skip(outcome)
  if (after.owned.includes(bossId)) return skip('already-owned')

  after.owned.push(bossId)
  return {after, granted: bossId, reason: 'first-win'}
}

// B6.1b · Show eligible fragments in acquisition order. No automatic choice.
export function fragmentSlot(state) {
  const {owned, equipped = null} = copyState(state)
  const unlocked = owned.includes('keeper')
  return {unlocked, options: unlocked ? owned : [], equipped}
}

// The simulator supplies the current phase separately from the player's choice.
// A return to an earlier boss uses the same slot and the same preparation rule.
export function equipFragment(state, choice, phase) {
  const after = copyState(state)
  requireFields(choice, ['campaignId', 'fragmentId'])
  const {campaignId, fragmentId} = choice
  checkCampaign(campaignId)
  checkBoss(fragmentId)
  if (!['before-battle', 'active', 'finished'].includes(phase)) {
    throw new RangeError('Invalid battle phase')
  }
  if (campaignId !== after.campaignId) return {after, reason: 'foreign-campaign'}
  if (phase !== 'before-battle') return {after, reason: 'not-before-battle'}
  if (!after.owned.includes('keeper')) return {after, reason: 'locked'}
  if (!after.owned.includes(fragmentId)) return {after, reason: 'not-owned'}
  if (after.equipped === fragmentId) return {after, reason: 'already-equipped'}

  after.equipped = fragmentId
  return {after, reason: 'equipped'}
}

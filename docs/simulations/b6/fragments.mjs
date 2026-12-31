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

function checkState(state) {
  requireFields(state, ['campaignId', 'owned'])
  checkCampaign(state.campaignId)
  const {owned} = state
  if (Object.keys(state).length !== 2 || !Array.isArray(owned) || owned.length > bossIds.length) {
    throw new RangeError('Invalid fragment state')
  }
  for (const id of owned) checkBoss(id)
  if (new Set(owned).size !== owned.length) throw new RangeError('Duplicate fragment')
}

// Accept the B6 slice and the resolved outcome. HP alone cannot distinguish
// victory from simultaneous defeat. The caller commits "after" before replay.
export function awardFragment(state, event) {
  checkState(state)
  requireFields(event, ['campaignId', 'bossId', 'confirmed', 'outcome'])
  const {campaignId, bossId, confirmed, outcome} = event
  checkCampaign(campaignId)
  checkBoss(bossId)
  if (typeof confirmed !== 'boolean' || !['active', 'win', 'loss', 'draw'].includes(outcome)) {
    throw new RangeError('Invalid battle result')
  }

  const after = {campaignId: state.campaignId, owned: [...state.owned]}
  const skip = reason => ({after, granted: null, reason})
  if (campaignId !== state.campaignId) return skip('foreign-campaign')
  if (!confirmed) return skip('preview')
  if (outcome !== 'win') return skip(outcome)
  if (after.owned.includes(bossId)) return skip('already-owned')

  after.owned.push(bossId)
  return {after, granted: bossId, reason: 'first-win'}
}

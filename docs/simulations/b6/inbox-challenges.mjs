import {inbox} from '../b4/inbox.mjs'
import {responses, requireEvidence as check} from './challenge-evidence.mjs'

export const inboxChallenges = Object.freeze([
  {id: 'inbox-clean', name: 'Čisté vlákno', route: 'cheaper',
    goal: 'Pri jednej odpovedi odstráň odhodením kariet všetok spam a vyhraj.'},
  {id: 'inbox-attachments', name: 'Všetky prílohy', route: 'dearer',
    goal: 'Pri odpovedi na aspoň dvoch hrdinov si ponechaj všetky karty, zablokuj každý zásah a vyhraj.'},
  {id: 'inbox-incident', name: 'Incident uzavretý', route: 'equal',
    goal: 'Odhoď kartu označeného hrdinu, na ňom úplne zablokuj Hlásenie o incidente a vyhraj.'}
].map(Object.freeze))

export function evaluateInbox(steps) {
  let spam = 0, clean = false, attachments = false, incident = false
  for (const {move, phase, living, strike, result} of responses(steps, inbox)) {
    const {hand, target, spread, forces, force, outgoingSpam} = strike
    const reply = move.id === 'reply', urgent = move.id === 'urgent'
    check(hand && spread === reply && target.length === (reply ? living.length : 1))
    const {mark, kept, eligible, discarded, remainingSpam} = hand
    check([kept, eligible, discarded].every(Array.isArray))
    const cards = [...kept, ...discarded]
    const discardedCount = discarded.length
    check(cards.length <= inbox.openingLimit && new Set(cards).size === cards.length &&
      cards.every(id => typeof id === 'string' && id.trim()) &&
      new Set(eligible).size === eligible.length && [...eligible].every(id => cards.includes(id)) &&
      discarded.every(id => eligible.includes(id)) && (!discardedCount || kept.length > 0))
    check((urgent ? living.includes(mark) : mark === null) && reply === (spam > 0) &&
      (!reply || eligible.length === cards.length) && discardedCount <= (reply ? spam : urgent ? 1 : 0) &&
      remainingSpam === (reply ? spam - discardedCount : 0))
    const power = move.power[phase - 1] + (reply ? remainingSpam * move.perSpam : 0) -
      (urgent && discardedCount ? move.relief : 0)
    check([0, 3, 4].includes(power - force) && target.every(i => forces[i] === force) &&
      outgoingSpam === (move.spam?.[phase - 1] ?? 0) &&
      result.after.spam === (result.outcome === 'active' ? outgoingSpam : 0))
    if (reply && !remainingSpam) clean = true
    if (reply && !discardedCount && kept.length > 0 && living.length >= 2 &&
        result.fullBlocks === living.length) attachments = true
    if (urgent && discardedCount && target[0] === mark && result.fullBlocks === 1) incident = true
    // Carry the actual flood, even across a phase change.
    spam = outgoingSpam
  }
  const completed = [clean, attachments, incident]
  return inboxChallenges.filter((_, i) => completed[i]).map(g => g.id)
}

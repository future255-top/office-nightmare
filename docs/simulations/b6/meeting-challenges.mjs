import {meeting} from '../b4/meeting.mjs'
import {responses, requireEvidence as check} from './challenge-evidence.mjs'

export const meetingChallenges = Object.freeze([
  {id: 'meeting-vote', name: 'Hlas proti', rule: 'voice',
    goal: 'Pri Tichom súhlase zapoj aspoň dvoch hrdinov, úplne zablokuj útok a vyhraj.'},
  {id: 'meeting-present', name: 'Plná prezenčka', rule: 'team',
    goal: 'Pri Povinnej účasti nech prehovoria všetci traja a nikto nestratí HP. Vyhraj boj.'},
  {id: 'meeting-objection', name: 'Mimo poradia', rule: 'block',
    goal: 'Keď chýba kvórum, úplne zastav predčasnú Zamietnutú námietku a vyhraj.'}
].map(Object.freeze))

// Card owners from B3, before the round resets. An ultimate can speak in
// the encounter but does not count as a card for the carry bonus.
export function protectCarry(rule, owner, played, fullBlocks) {
  if (rule === 'block') return fullBlocks > 0
  const actors = Object.keys(played).filter(id => played[id] > 0)
  if (rule === 'voice') return actors.length === 2 && !actors.includes(owner)
  return rule === 'team' && actors.length === 3
}

export function evaluateMeeting(steps) {
  const [vote, attendance, debate] = meeting.cycle
  const completed = [false, false, false]
  let swapped = null, discussion = 0
  for (const {move: scheduled, phase, living, strike, result} of responses(steps, meeting)) {
    const {spread, force, forces, target, needed, missingShield, bonus} = strike
    const {after, interrupted, fullBlocks} = result
    const active = result.outcome === 'active'
    // The vote fixes the next two moves. Never infer the move from localized text.
    const move = !swapped ? scheduled : scheduled === attendance ? debate : attendance
    const power = move.power + (phase === 2 ? meeting.phaseBonus : 0) + bonus
    check(bonus === (move === debate ? discussion : 0) && [0, 3, 4].includes(power - force))
    check(spread === (move === attendance) && target.length === (spread ? living.length : 1))
    check(move === vote || (needed === null && strike.swapped === swapped))
    check(move === debate || missingShield === null)
    let stopped = null
    if (spread) {
      // Only a confirmed speaker receives the five-point reduction in B4.
      const relief = living.map(i => force - forces[i])
      check(relief.every(n => n === 0 || n === attendance.relief))
      if (living.length === 3 && fullBlocks === 3 && relief.every(Boolean)) completed[1] = true
    } else {
      const i = target[0]
      check(forces[i] === force)
      if (move === vote) {
        check(Number.isInteger(needed) && needed >= 0 && needed <= Math.min(vote.quorum, living.length))
        swapped = needed > 0
        check(strike.swapped === swapped)
        stopped = !swapped
        if (stopped && living.length >= vote.quorum && fullBlocks === 1) completed[0] = true
      } else {
        check(missingShield === force - result.blocked[i])
        stopped = fullBlocks === 1
        if (swapped && stopped) completed[2] = true
        discussion = stopped ? 0 : Math.min(debate.cap, discussion + debate.step)
      }
    }
    if (scheduled === debate) swapped = null
    check(interrupted === (active ? stopped : null) && after.swapped === (active ? swapped : null) &&
      after.discussionBonus === (active ? discussion : 0))
  }
  return meetingChallenges.filter((_, i) => completed[i]).map(g => g.id)
}

// B5.1c · All rules require membership in the supplied continuing party.
// A repeat, preview or loss creates no win and cannot open access to savings.
export const validPolicy = policy => ['origin', 'latest', 'veteran'].includes(policy)

const fought = (win, hero) => win.participants.includes(hero)

export function pendingChoice(book) {
  const last = book.wins.at(-1)
  return last?.offers && book.claimed !== last.boss ? last.boss : null
}

// One entry per point. Credits refer to validated wins in the current
// campaign, never to the lineup supplied by the buyer for an earlier battle.
function maySpend(book, hero, source) {
  const last = book.wins.at(-1)
  if (source.boss === last.boss || book.policy === 'origin') return fought(source, hero)
  if (book.policy === 'latest') return fought(last, hero)
  return book.wins.some(win => fought(win, hero))
}

export function eligiblePoints(book, hero) {
  return book.credits.filter(source => maySpend(book, hero, source)).length
}

// Debit the oldest eligible points first. No partial payment when only
// one of two required points belongs to the selected hero.
export function payment(book, hero, cost) {
  if (book.mode === 'choice') {
    if (pendingChoice(book) === null) return {reason: 'no-choice'}
    if (!fought(book.wins.at(-1), hero)) return {reason: 'ineligible-hero'}
    return {credits: [], sources: []}
  }
  if (book.points < cost) return {reason: 'insufficient-points'}
  const sources = [], credits = []
  for (const win of book.credits) {
    if (sources.length < cost && maySpend(book, hero, win)) sources.push(win.boss)
    else credits.push(win)
  }
  if (sources.length < cost) return {reason: 'ineligible-points'}
  return {credits, sources}
}

// The v21 comparator checks the entire announcement, including its title.
// Translate only the specified story label. Any other difference must surface.
export function withCampaignLabel(model, story, campaign) {
  function title(plan) {
    return plan?.name === story ? {...plan, name: campaign} : plan
  }
  return {
    intent(state, effects) {
      return title(model.intent(state, effects))
    },
    resolve(state, effects) {
      const result = model.resolve(state, effects)
      return {...result, strike: title(result.strike)}
    }
  }
}

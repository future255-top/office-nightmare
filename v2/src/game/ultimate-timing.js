// Presentation only: cards remain governed by the authoritative battle engine.
export const ULTIMATE_DURATION_MS=3200;
export const ULTIMATE_CHARGE_END=.35;
export const ULTIMATE_RELEASE_START=.68;
export function ultimatePose(progress){
  return progress<ULTIMATE_CHARGE_END?'charge':progress<ULTIMATE_RELEASE_START?'signature':'release';
}

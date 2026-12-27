import {createProfile,validProfile} from './campaign.js';

export const PROFILE_KEY='office-nightmares:v2:campaign:v1';

const fail=(error,profile=null)=>({ok:false,error,profile});
const ok=profile=>({ok:true,profile});

export function readCampaign(storage) {
  let raw;
  try { raw=storage.getItem(PROFILE_KEY); }
  catch { return fail('STORAGE_UNAVAILABLE'); }
  if(raw===null) return ok(null);
  try {
    const profile=JSON.parse(raw);
    return validProfile(profile)?ok(profile):{...fail('CORRUPT_PROFILE'),raw};
  } catch { return {...fail('CORRUPT_PROFILE'),raw}; }
}

function write(storage,next,previous) {
  try {
    storage.setItem(PROFILE_KEY,JSON.stringify(next));
    return ok(next);
  } catch { return fail('STORAGE_WRITE_FAILED',previous); }
}

export function initializeCampaign(storage,campaignId) {
  const current=readCampaign(storage);
  if(!current.ok) return current;
  if(current.profile!==null) return fail('PROFILE_EXISTS',current.profile);
  let profile;
  try{profile=createProfile(campaignId);}catch{return fail('INVALID_CAMPAIGN_ID');}
  return write(storage,profile,null);
}

// Optimistic revision check. Synchronous localStorage is not a transactional
// multi-tab database; this prevents normal stale-state overwrites, not a
// hostile client or a true cross-tab simultaneous write race.
function sameRevision(stored,expected) {
  return stored&&expected&&stored.campaignId===expected.campaignId&&stored.revision===expected.revision&&
    JSON.stringify(stored)===JSON.stringify(expected);
}

export function persistCampaign(storage,previous,next) {
  if(!validProfile(previous)||!validProfile(next)||next.campaignId!==previous.campaignId||
    next.revision!==previous.revision+1) return fail('INVALID_TRANSITION',previous);
  const current=readCampaign(storage);
  if(!current.ok) return fail(current.error,previous);
  if(!sameRevision(current.profile,previous)) return fail('STALE_PROFILE',previous);
  return write(storage,next,previous);
}

export function resetCampaign(storage,previous,newCampaignId,confirmed) {
  if(confirmed!==true) return fail('RESET_CANCELLED',previous);
  if(!validProfile(previous)) return fail('INVALID_PROFILE',previous);
  const current=readCampaign(storage);
  if(!current.ok) return fail(current.error,previous);
  if(!sameRevision(current.profile,previous)) return fail('STALE_PROFILE',previous);
  if(newCampaignId===previous.campaignId) return fail('INVALID_CAMPAIGN_ID',previous);
  let fresh;
  try{fresh=createProfile(newCampaignId);}catch{return fail('INVALID_CAMPAIGN_ID',previous);}
  return write(storage,fresh,previous);
}

// A corrupt v2 save is never overwritten by read/initialization. An explicit
// confirmation plus the observed raw snapshot is required to recover.
export function resetCorruptCampaign(storage,{expectedRaw,newCampaignId,confirmed}={}) {
  if(confirmed!==true) return fail('RESET_CANCELLED');
  let raw;
  try{raw=storage.getItem(PROFILE_KEY);}catch{return fail('STORAGE_UNAVAILABLE');}
  if(typeof raw!=='string'||raw!==expectedRaw) return fail('STALE_PROFILE');
  try{if(validProfile(JSON.parse(raw))) return fail('PROFILE_NOT_CORRUPT');}catch{}
  let fresh;
  try{fresh=createProfile(newCampaignId);}catch{return fail('INVALID_CAMPAIGN_ID');}
  return write(storage,fresh,null);
}

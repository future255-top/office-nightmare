// Presentation only. Never infer combat rules from artwork.
export function bossPose(boss,spec,progress=0){
  if(!boss)return 'idle';
  if(boss.hp<=0)return 'defeat';
  if(spec?.kind==='hit'&&spec.targets?.includes(boss.id))return spec.blocked?'guard':'hit';
  if(spec?.kind==='boss'&&spec.source===boss.id)return progress>=.12&&progress<.95?'attack':'idle';
  if((spec?.kind==='guard'&&spec.source===boss.id)||(spec?.kind==='shield'&&spec.targets?.includes(boss.id)))return 'guard';
  return 'idle';
}

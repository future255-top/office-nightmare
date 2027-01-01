// Last attempt only. 9 and 10 are B4 IDs, not D4 stage numbers.
export function hint(mode,now,last){
 if(!['recognise','block'].includes(mode)||!['hallucination','architect'].includes(now.boss)||
    !last||last.boss!==now.boss||last.campaignId!==now.campaignId||!now.campaignId||
    last.attempt+1!==now.attempt||last.battleId===now.battleId)return null
 return {boss:now.boss==='architect'?10:9,blocked:mode==='block'&&last.blocked===true}
}

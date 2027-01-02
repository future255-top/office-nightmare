import * as p from './path.mjs'
import {seventhWin} from './firewall-fixtures.mjs'
import {firewallLines} from './firewall-lines.mjs'

export function eighthWin(i){
 const {db,done}=seventhWin(i),fw=firewallLines[i]
 let current=p.confirmFirewall(db,done,fw.team)
 for(const m of fw.line)current=p.commitFirewall(db,current,m)
 return p.commitFirewallReward(db,current,p.firewallRewards(current)[0])
}

import {clients,summary} from './client-data.mjs'
const runs=clients(process.argv[2])
const groups=Object.groupBy(runs,r=>r.difficulty)
console.log(JSON.stringify({reference:'d8b87ad0c7073d55166387aa1cd4c12b87b10a69',all:summary(runs),
 contracts:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,summary(v)]))},null,1))

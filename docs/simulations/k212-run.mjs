import {study} from './k212-audit.mjs'
const [team,state]=process.argv.slice(2)
console.log(JSON.stringify(study(Number(team),state)))

export const bosses=Object.freeze('hydra keeper inbox dashboard query sas meeting firewall auditor kpi archivist replica admin hallucination architect'.split(' '))
export const heroes=Object.freeze('chronos aegis ember elixir oracle hex aurora volt nexus nox'.split(' '))
export const required=Object.freeze({auditor:'hex',kpi:'aurora',replica:'nox',admin:'nexus'})
export const phases=id=>id==='architect'?3:id==='hydra'?1:2

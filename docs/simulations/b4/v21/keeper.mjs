import * as model from '../keeper.mjs'
import {withCampaignLabel} from './labels.mjs'

export const {intent, resolve} = withCampaignLabel(model, 'Časová pečiatka', 'Posledný podpis')

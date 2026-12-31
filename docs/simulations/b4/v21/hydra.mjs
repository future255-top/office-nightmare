import * as model from '../hydra.mjs'
import {withCampaignLabel} from './labels.mjs'

export const {intent, resolve} = withCampaignLabel(model, 'Trojité hodnotenie', 'Trojitý výdych')

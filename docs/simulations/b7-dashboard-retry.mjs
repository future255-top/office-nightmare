import {kitchenAttempts} from './b7-kitchen-retry.mjs'
import {dashboardOpening,startDashboard} from './b7-dashboard-entry.mjs'
import {dashboardBattle,stepDashboardFight} from './b7-dashboard.mjs'

export const rules='B7.3e/dashboard-attempts/model/1'

const {read,settle,choices,preview}=kitchenAttempts({rules,startEntry:startDashboard,
 battle:dashboardBattle,openingFor:dashboardOpening,advance:stepDashboardFight})
export {read as replayDashboardAttempts,settle as settleDashboard,
 choices as dashboardChoicesAfterLoss,preview as previewDashboardChange}

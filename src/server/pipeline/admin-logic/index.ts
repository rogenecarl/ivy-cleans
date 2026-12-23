// The admin server actions' substance, framework-free so tests run in plain node. Nothing here imports next/*.
// Functions return results instead of throwing: a thrown Error reaches the browser as a useless digest.

export { errorMessage, isStageId } from './shared'
export type { ActionResult, CityRow, CityStatus, CreateResult, SuburbRow } from './shared'
export {
  buildOps,
  cityKeyStatusLogic, createDraftFromFields,
  formatOpsFields,
  MAX_PROFILES,
  MAX_REVIEWS,
  MAX_REVIEWS_LENGTH,
  parseProfiles,
  parseReviews,
  parseZips,
} from './create'
export type {
  BuildOpsResult,
  MarketReview,
  NewCityFields,
  OpsFields,
  ParseProfilesResult,
  ParseReviewsResult,
} from './create'
export { deleteSiteLogic, listCities, listSiteSummaries, type SiteSummary, readMarketLogic, readOpsLogic, updateContactLogic, updateOpsLogic, updateRecruitingLogic } from './sites'
export type { MarketSnapshot } from './sites'
export {
  addPhotoLogic,
  removeAboutStoryLogic,
  removePhotoLogic,
  savePhotoCaptionsLogic,
  writeAboutStoryLogic,
} from './photos'
export type { PhotoUpload } from './photos'
export {
  checkProvisioningLogic,
  discardDraftLogic,
  finalizeLogic,
  normalizeSuburbs,
  publishLogic,
  updateSuburbsLogic,
} from './review'
export { decideClaimLogic, getProgressLogic, recordUsage, isItemStage, listDecisionsLogic, pendingItemsLogic, type UndecidedClaim, regenerateLogic, runStageLogic, type ItemStage, type PendingItems } from './run'
export type { ProgressSnapshot } from './run'
export { siteStage, type SiteStage, type StageView } from './stage'

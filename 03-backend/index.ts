/**
 * 03-backend/index.ts
 * 后端公共导出入口（前端仅需引入 createGameAPI 与类型契约，不触碰内部模块）
 */

export { createGameAPI, LocalGameAPI, type CreateGameAPIOptions } from './api.ts';
export { loadPack, interpolateText } from './core/loader.ts';
export { evalCondition, applyEffects, clampStat, getMaxFatForIdentity } from './core/rules.ts';
export {
  MemoryStorage,
  createBrowserStorage,
  createInitialSave,
  parseSaveJson,
  serializeSave,
  validateSaveData,
  type StorageAdapter,
} from './core/save.ts';

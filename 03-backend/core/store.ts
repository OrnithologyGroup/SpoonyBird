/**
 * 03-backend/core/store.ts
 * 内存状态容器 + 领域事件总线 + 自动持久化桥接。
 */

import type { GameEvent, SaveData } from '../../01-types/index.ts';
import {
  DEFAULT_STORAGE_KEY,
  createInitialSave,
  parseSaveJson,
  serializeSave,
  type StorageAdapter,
} from './save.ts';

export type EventListener = (ev: GameEvent) => void;

export class GameStore {
  private state: SaveData;
  private readonly storage: StorageAdapter;
  private readonly storageKey: string;
  private readonly listeners = new Set<EventListener>();
  private activeMiniGameId: string | null = null;

  constructor(storage: StorageAdapter, now: number, storageKey = DEFAULT_STORAGE_KEY) {
    this.storage = storage;
    this.storageKey = storageKey;
    this.state = createInitialSave(now);
  }

  getState(): SaveData {
    return this.state;
  }

  setState(next: SaveData, persist = true): void {
    this.state = next;
    if (persist) {
      this.saveToStorage();
    }
  }

  getActiveMiniGameId(): string | null {
    return this.activeMiniGameId;
  }

  setActiveMiniGameId(id: string | null): void {
    this.activeMiniGameId = id;
  }

  loadFromStorage(now: number): boolean {
    const raw = this.storage.getItem(this.storageKey);
    if (!raw) {
      this.state = createInitialSave(now);
      return false;
    }
    const parsed = parseSaveJson(raw);
    if (!parsed.ok) {
      this.state = createInitialSave(now);
      return false;
    }
    this.state = parsed.data;
    return true;
  }

  saveToStorage(): void {
    try {
      this.storage.setItem(this.storageKey, serializeSave(this.state));
    } catch {
      // 忽略超出配额等存储异常，确保主逻辑不中断
    }
  }

  exportJson(): string {
    return serializeSave(this.state);
  }

  onEvent(fn: EventListener): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  emit(ev: GameEvent): void {
    for (const listener of [...this.listeners]) {
      listener(ev);
    }
  }
}

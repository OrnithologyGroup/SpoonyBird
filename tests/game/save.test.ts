import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { createGameAPI, MemoryStorage } from '../../src/game/index.ts';

describe('src/game save/import & demo presets', () => {
  it('旧试玩存档不会混入南迁上篇，拒绝导入时保留当前进度', async () => {
    const storage = new MemoryStorage();
    const api = createGameAPI({ storage });
    await api.init();
    await api.dispatch({ type: 'LOAD_DEMO', preset: 'station1_post_banding' });
    const current = api.exportSave();
    const old = JSON.stringify({ ...JSON.parse(current), version: 2 });
    const freshStorage = new MemoryStorage();
    freshStorage.setItem('spoony_bird_save_v2', old);
    const fresh = createGameAPI({ storage: freshStorage });
    await fresh.init();
    assert.equal(fresh.getView('home').identity, null);
    assert.equal((await api.dispatch({ type: 'IMPORT_SAVE', rawJson: old })).ok, false);
    assert.equal(api.exportSave(), current);
    assert.equal(freshStorage.getItem('spoony_bird_save_v2'), old);
  });

  it('exports and imports save JSON safely while rejecting malformed inputs', async () => {
    const api1 = createGameAPI({ storage: new MemoryStorage(), now: () => 1_735_689_600_000 });
    await api1.init();
    await api1.dispatch({ type: 'LOAD_DEMO', preset: 'station1_post_banding' });

    const exported = api1.exportSave();
    assert.ok(exported.includes('"E7"'));

    const api2 = createGameAPI({ storage: new MemoryStorage(), now: () => 1_735_689_600_000 });
    await api2.init();

    // Reject invalid JSON
    const badJson = await api2.dispatch({ type: 'IMPORT_SAVE', rawJson: '{broken' });
    assert.equal(badJson.ok, false);
    assert.equal(badJson.errorCode, 'INVALID_SAVE_JSON');

    // Reject incompatible version
    const badVer = await api2.dispatch({ type: 'IMPORT_SAVE', rawJson: JSON.stringify({ version: 999 }) });
    assert.equal(badVer.ok, false);

    // Import valid save
    const good = await api2.dispatch({ type: 'IMPORT_SAVE', rawJson: exported });
    assert.equal(good.ok, true);
    const home = api2.getView('home');
    assert.equal(home.identity?.flagColor, 'lime_green');
    assert.equal(home.identity?.flagCode, 'E7');
    assert.equal(home.tasks.find((t) => t.storyId === 'st1_m3_wind_depart')?.locked, false);
  });
});

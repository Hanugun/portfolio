import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inspectionLayout } from './inspection-layout.ts';

test('wide layouts reserve separate product and control columns', () => {
  for (const [width, height] of [[1100, 801], [1440, 900], [1920, 1080]]) {
    for (const film of [false, true]) {
      const layout = inspectionLayout(width, height, 132, film);
      assert.equal(layout.wide, true);
      const productRight = layout.centerX + layout.stageWidth / 2;
      const controlsLeft = width - 24 - layout.controlsWidth;
      assert.ok(controlsLeft - productRight >= 24);
      assert.ok(layout.stageHeight >= 420);
      assert.ok(layout.top >= 156);
    }
  }
});

test('compact screens retain a readable product stage rather than fitting controls above the fold', () => {
  for (const [width, height] of [[390, 844], [720, 853], [1440, 800], [667, 375]]) {
    const layout = inspectionLayout(width, height, 110);
    assert.equal(layout.wide, false);
    assert.ok(layout.stageHeight >= 360);
    assert.ok(layout.controlsWidth <= width - 32);
    assert.equal(layout.centerX, width / 2);
    assert.ok(layout.top > 110);
  }
});

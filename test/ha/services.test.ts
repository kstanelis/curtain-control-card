import { describe, expect, it } from 'vitest';
import { callCover } from '../../src/ha/services';
import { fakeHass } from '../helpers/hass';

const plain = { entityId: 'cover.a', inverted: false };
const inverted = { entityId: 'cover.a', inverted: true };

describe('callCover', () => {
  it.each([
    ['open', 'open_cover'],
    ['close', 'close_cover'],
    ['stop', 'stop_cover'],
  ] as const)('%s → cover.%s', async (action, service) => {
    const hass = fakeHass({});
    await callCover(hass, action, plain);
    expect(hass.calls).toEqual([['cover', service, { entity_id: 'cover.a' }]]);
  });

  it('set → set_cover_position with position', async () => {
    const hass = fakeHass({});
    await callCover(hass, 'set', plain, 40);
    expect(hass.calls).toEqual([
      ['cover', 'set_cover_position', { entity_id: 'cover.a', position: 40 }],
    ]);
  });

  it.each([
    ['open', 'close_cover'],
    ['close', 'open_cover'],
    ['stop', 'stop_cover'],
  ] as const)('inverted: %s → cover.%s', async (action, service) => {
    const hass = fakeHass({});
    await callCover(hass, action, inverted);
    expect(hass.calls).toEqual([['cover', service, { entity_id: 'cover.a' }]]);
  });

  it('inverted: set sends the mirrored position', async () => {
    const hass = fakeHass({});
    await callCover(hass, 'set', inverted, 40);
    expect(hass.calls).toEqual([
      ['cover', 'set_cover_position', { entity_id: 'cover.a', position: 60 }],
    ]);
  });
});

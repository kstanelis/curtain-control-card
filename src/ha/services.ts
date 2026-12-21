import { oppositePosition } from '../model/invert';
import type { HomeAssistant } from './types';

export type ButtonAction = 'open' | 'close' | 'stop';
export type CoverAction = ButtonAction | 'set';

const SERVICE: Record<CoverAction, string> = {
  open: 'open_cover',
  close: 'close_cover',
  stop: 'stop_cover',
  set: 'set_cover_position',
};

const INVERTED: Record<CoverAction, CoverAction> = {
  open: 'close',
  close: 'open',
  stop: 'stop',
  set: 'set',
};

/** The cover a command goes to; an inverted one gets the mirrored command. */
export interface CoverTarget {
  readonly entityId: string;
  readonly inverted: boolean;
}

/** The only place the card calls Home Assistant services. */
export function callCover(
  hass: HomeAssistant,
  action: ButtonAction,
  target: CoverTarget,
): Promise<unknown>;
/** `position` is a core value already clamped to 0–100 (`clampPercent` / `pointerToPercent`). */
export function callCover(
  hass: HomeAssistant,
  action: 'set',
  target: CoverTarget,
  position: number,
): Promise<unknown>;
export function callCover(
  hass: HomeAssistant,
  action: CoverAction,
  target: CoverTarget,
  position?: number,
): Promise<unknown> {
  const data: Record<string, unknown> = { entity_id: target.entityId };
  if (action === 'set' && position !== undefined) {
    data.position = target.inverted ? oppositePosition(position) : position;
  }
  return hass.callService('cover', SERVICE[target.inverted ? INVERTED[action] : action], data);
}

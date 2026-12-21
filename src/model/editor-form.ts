import { DEFAULTS, MAX_ENTITIES, type CardConfig, type EntityConf } from '../config';

/** Flat ha-form data: `entity_ids`, `name:<entity id>`, `invert:<entity id>`, style, theme, height, accent. */
export type FormData = Record<string, unknown>;

/** Form key prefix of a per-cover name field: `name:<entity id>`. */
export const NAME_FIELD = 'name:';
/** Form key prefix of a per-cover invert switch: `invert:<entity id>`. */
export const INVERT_FIELD = 'invert:';
const str = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');

/**
 * The form keys per-cover settings by entity id, so one entity listed twice cannot carry two
 * names or be both inverted and not.
 */
export function formCanShow(config: CardConfig): boolean {
  const first = new Map<string, EntityConf>();
  return config.entities.every((e) => {
    const seen = first.get(e.entity);
    if (!seen) first.set(e.entity, e);
    return !seen || (seen.name === e.name && seen.invert === e.invert);
  });
}

export function toForm(config: CardConfig): FormData {
  const data: FormData = {
    entity_ids: config.entities.map((e) => e.entity),
    style: config.style,
    theme: config.theme,
  };
  for (const e of config.entities) {
    if (e.name) data[`${NAME_FIELD}${e.entity}`] = e.name;
    if (e.invert) data[`${INVERT_FIELD}${e.entity}`] = true;
  }
  if (config.height !== DEFAULTS.height) data.height = config.height;
  if (config.accent) data.accent = config.accent;
  return data;
}

/** Config to save: defaults and empty values left out, unknown keys from `prev` kept. */
export function fromForm(prev: CardConfig, data: FormData): Record<string, unknown> {
  const ids = (Array.isArray(data.entity_ids) ? (data.entity_ids as unknown[]) : [])
    .filter((id): id is string => typeof id === 'string' && id !== '')
    .slice(0, MAX_ENTITIES);
  const out: Record<string, unknown> = { ...prev };
  out.entities = ids.map((entity) => {
    const conf: EntityConf = { entity };
    const name = str(data[`${NAME_FIELD}${entity}`]);
    if (name) conf.name = name;
    if (data[`${INVERT_FIELD}${entity}`] === true) conf.invert = true;
    return name || conf.invert ? conf : entity;
  });
  const set = (key: string, value: string, fallback?: string) => {
    if (value && value !== fallback) out[key] = value;
    else Reflect.deleteProperty(out, key);
  };
  set('style', str(data.style), DEFAULTS.style);
  set('theme', str(data.theme), DEFAULTS.theme);
  set('height', str(data.height), DEFAULTS.height);
  set('accent', str(data.accent));
  return out;
}

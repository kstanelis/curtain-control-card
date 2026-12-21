export type CardStyle = 'pill' | 'fabric';
export type ThemeMode = 'auto' | 'light' | 'dark';

export interface EntityConf {
  entity: string;
  name?: string;
  /** Motor mounted the other way: the card mirrors position, state and open/close. */
  invert?: true;
}

export interface CardConfig {
  type: string;
  entities: EntityConf[];
  style: CardStyle;
  theme: ThemeMode;
  height: string;
  accent?: string;
  [key: string]: unknown;
}

/** Custom element name; Lovelace type is `custom:${CARD_TYPE}`. */
export const CARD_TYPE = 'curtain-control-card';

export const MAX_ENTITIES = 8;

export const DEFAULTS = { style: 'pill', theme: 'auto', height: '360px' } as const;

const STYLES: readonly string[] = ['pill', 'fabric'];
const THEMES: readonly string[] = ['auto', 'light', 'dark'];

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** Accepted entity domain. */
export const isCoverId = (id: string): boolean => id.startsWith('cover.');

function normalizeEntity(item: unknown): EntityConf {
  const raw = typeof item === 'string' ? { entity: item } : item;
  if (!isRecord(raw) || typeof raw.entity !== 'string' || raw.entity === '') {
    throw new Error('Each entity needs an entity id');
  }
  if (!isCoverId(raw.entity)) {
    throw new Error(`Only cover entities are supported: ${raw.entity}`);
  }
  if (raw.invert !== undefined && typeof raw.invert !== 'boolean') {
    throw new Error(`invert must be true or false: ${raw.entity}`);
  }
  const conf: EntityConf = { entity: raw.entity };
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  if (name) conf.name = name;
  if (raw.invert) conf.invert = true;
  return conf;
}

/** Validate a raw card config and fill defaults. Throws an Error with a user-facing message. */
export function normalizeConfig(raw: unknown, opts: { allowEmpty?: boolean } = {}): CardConfig {
  if (!isRecord(raw)) throw new Error('Invalid configuration');
  const list = Array.isArray(raw.entities) ? (raw.entities as unknown[]) : [];
  if (list.length === 0 && !opts.allowEmpty) throw new Error('Add at least one cover entity');
  if (list.length > MAX_ENTITIES) {
    throw new Error(`At most ${String(MAX_ENTITIES)} entities are supported`);
  }

  const style = raw.style ?? DEFAULTS.style;
  if (typeof style !== 'string' || !STYLES.includes(style)) {
    throw new Error('style must be pill or fabric');
  }
  const theme = raw.theme ?? DEFAULTS.theme;
  if (typeof theme !== 'string' || !THEMES.includes(theme)) {
    throw new Error('theme must be auto, light or dark');
  }
  const rawHeight = typeof raw.height === 'number' ? String(raw.height) : raw.height;
  const height =
    typeof rawHeight === 'string' && rawHeight.trim() !== ''
      ? /^\d+(\.\d+)?$/.test(rawHeight.trim())
        ? `${rawHeight.trim()}px`
        : rawHeight
      : DEFAULTS.height;

  const accent = typeof raw.accent === 'string' ? raw.accent.trim() : '';

  const config: CardConfig = {
    ...raw,
    type: typeof raw.type === 'string' ? raw.type : '',
    entities: list.map(normalizeEntity),
    style: style as CardStyle,
    theme: theme as ThemeMode,
    height,
  };
  // Blank or non-string accent → unset, so the theme default applies.
  if (accent) config.accent = accent;
  else delete config.accent;
  return config;
}

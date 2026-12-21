const OPPOSITE: Readonly<Record<string, string>> = {
  open: 'closed',
  closed: 'open',
  opening: 'closing',
  closing: 'opening',
};

/** The state an inverted cover is really in; states without a direction stay as they are. */
export const oppositeState = (state: string): string => OPPOSITE[state] ?? state;

/** Mirror of a 0–100 position. */
export const oppositePosition = (position: number): number => 100 - position;

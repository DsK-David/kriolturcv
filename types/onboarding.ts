export type IslandSelection = { mode: 'specific'; islandIds: string[] } | { mode: 'explore' };

export type OnboardingSelections = {
  /** Empty if the Welcome screen was skipped. */
  interests: string[];
  /** Null if the Islands screen was skipped. */
  islands: IslandSelection | null;
};

import type { TFunction } from 'i18next';

import type { ManeuverKind } from './directions.types';

const MANEUVER_I18N_KEY: Record<ManeuverKind, string> = {
  depart: 'map.directions.maneuver.depart',
  arrive: 'map.directions.maneuver.arrive',
  'turn-left': 'map.directions.maneuver.turnLeft',
  'turn-right': 'map.directions.maneuver.turnRight',
  'turn-slight-left': 'map.directions.maneuver.turnSlightLeft',
  'turn-slight-right': 'map.directions.maneuver.turnSlightRight',
  'turn-sharp-left': 'map.directions.maneuver.turnSharpLeft',
  'turn-sharp-right': 'map.directions.maneuver.turnSharpRight',
  continue: 'map.directions.maneuver.continue',
  uturn: 'map.directions.maneuver.uturn',
  'roundabout-left': 'map.directions.maneuver.roundaboutLeft',
  'roundabout-right': 'map.directions.maneuver.roundaboutRight',
};

/** Maneuvers whose sentence doesn't reference a street (nothing to fall back to). */
const STREETLESS_MANEUVERS = new Set<ManeuverKind>(['arrive', 'depart', 'uturn']);

export function buildInstructionText(t: TFunction, maneuver: ManeuverKind, streetName: string): string {
  const key = MANEUVER_I18N_KEY[maneuver];
  if (STREETLESS_MANEUVERS.has(maneuver)) return t(key);
  const street = streetName || t('map.directions.maneuver.unnamedRoad');
  return t(key, { street });
}

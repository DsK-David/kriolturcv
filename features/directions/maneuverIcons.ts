import {
  ArrowBendUpLeftIcon,
  ArrowBendUpRightIcon,
  ArrowsClockwiseIcon,
  ArrowUpIcon,
  ArrowUUpLeftIcon,
  FlagCheckeredIcon,
  NavigationArrowIcon,
  type Icon,
} from 'phosphor-react-native';

import type { ManeuverKind } from './directions.types';

/** One glyph per normalized maneuver — same vocabulary the backend returns (maneuver.ts). */
export const MANEUVER_ICONS: Record<ManeuverKind, Icon> = {
  depart: NavigationArrowIcon,
  arrive: FlagCheckeredIcon,
  'turn-left': ArrowBendUpLeftIcon,
  'turn-slight-left': ArrowBendUpLeftIcon,
  'turn-sharp-left': ArrowBendUpLeftIcon,
  'turn-right': ArrowBendUpRightIcon,
  'turn-slight-right': ArrowBendUpRightIcon,
  'turn-sharp-right': ArrowBendUpRightIcon,
  continue: ArrowUpIcon,
  uturn: ArrowUUpLeftIcon,
  'roundabout-left': ArrowsClockwiseIcon,
  'roundabout-right': ArrowsClockwiseIcon,
};

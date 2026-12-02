import { BankIcon, MaskHappyIcon, MountainsIcon, TreeIcon, UmbrellaIcon, type Icon } from 'phosphor-react-native';

/** One glyph per real `tourist_places.category` value — used for both map pins and any future category legend. */
export const CATEGORY_ICONS: Record<string, Icon> = {
  praia: UmbrellaIcon,
  montanha: MountainsIcon,
  natureza: TreeIcon,
  historia: BankIcon,
  cultura: MaskHappyIcon,
};

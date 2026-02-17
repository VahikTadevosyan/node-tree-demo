import arrowDown from './arrow-down.png'
import arrowDownOutlined from './arrow-down-outlined.png'
import arrowUp from './arrow-up.png'
import arrowUpOutlined from './arrow-up-outlined.png'
import close from './close.png'
import closeOutlined from './close-outlined.png'
import plusLarge from './plus-large.png'
import plusLargeOutlined from './plus-large-outlined.png'
import plusSmall from './plus-small.png'
import plusSmallOutlined from './plus-small-outlined.png'

export const iconPairs = {
  arrowDown: { filled: arrowDown, outlined: arrowDownOutlined },
  arrowUp: { filled: arrowUp, outlined: arrowUpOutlined },
  close: { filled: close, outlined: closeOutlined },
  plusLarge: { filled: plusLarge, outlined: plusLargeOutlined },
  plusSmall: { filled: plusSmall, outlined: plusSmallOutlined },
} as const

export type IconPairName = keyof typeof iconPairs

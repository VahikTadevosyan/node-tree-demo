import React from 'react'
import { iconPairs, type IconPairName } from '../../../assets/icons'

type Props = {
  name: IconPairName
  label: string
  onClick?: () => void
  className?: string
  imgClassName?: string
}

export const IconButton: React.FC<Props> = ({ name, label, onClick, className, imgClassName }) => {
  const [hover, setHover] = React.useState(false)
  const src = hover ? iconPairs[name].filled : iconPairs[name].outlined

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    e.stopPropagation()
    onClick?.()
  }

  return (
    <button
      type="button"
      aria-label={label}
      onClick={handleClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      className={className}
      style={{
        background: 'transparent',
        border: 'none',
        padding: 0,
        cursor: 'pointer',
        lineHeight: 0,
      }}
    >
      <img src={src} alt="" className={imgClassName} draggable={false} />
    </button>
  )
}

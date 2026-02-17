import React from 'react'
import { IconButton } from '../../../shared/ui/IconButton/IconButton'

type BaseProps = {
  onClick?: () => void
  className?: string
  imgClassName?: string
}

export const TopConnectorPlusButton: React.FC<BaseProps> = (props) => (
  <IconButton name="plusSmall" label="Add sibling" {...props} />
)

export const BottomPlusButton: React.FC<BaseProps> = (props) => (
  <IconButton name="plusSmall" label="Add child page" {...props} />
)

export const BottomArrowButton: React.FC<BaseProps & { expanded: boolean }> = ({
  expanded,
  ...props
}) => (
  <IconButton
    name={expanded ? 'arrowUp' : 'arrowDown'}
    label={expanded ? 'Collapse' : 'Expand'}
    {...props}
  />
)

export const DeleteNodeButton: React.FC<BaseProps> = (props) => (
  <IconButton name="close" label="Delete page" {...props} />
)

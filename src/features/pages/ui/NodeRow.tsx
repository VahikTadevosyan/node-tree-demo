import React from 'react'
import { useDispatch } from 'react-redux'
import type { PageNode, Id } from '../model/types'
import { pagesActions } from '../model/pages.reducer'
import {
  BottomArrowButton,
  BottomPlusButton,
  DeleteNodeButton,
  TopConnectorPlusButton,
} from './TreeActionButtons'

type Meta = {
  parentId: Id | null
  index: number
  siblingsCount: number
}

type Props = {
  node: PageNode
  meta: Meta
}

export const NodeRow: React.FC<Props> = ({ node, meta }) => {
  const dispatch = useDispatch()

  const hasParent = meta.parentId !== null
  const isOnlyChild = meta.siblingsCount === 1
  const isLeftmost = meta.index === 0
  const isRightmost = meta.index === meta.siblingsCount - 1

  const showTopPlus = hasParent && (isOnlyChild || isLeftmost || isRightmost)

  const topSide: 'left' | 'right' = isOnlyChild ? 'right' : isLeftmost ? 'left' : 'right'

  const expanded = node.showSubPages !== false

  return (
    <div className="node__controls">
      {showTopPlus && (
        <TopConnectorPlusButton
          className="node__btn node__btn--top"
          onClick={() => dispatch(pagesActions.addSiblingNode(node.id, topSide))}
        />
      )}

      {node.subPages.length > 0 ? (
        <BottomArrowButton
          expanded={expanded}
          className="node__btn node__btn--bottom"
          onClick={() => dispatch(pagesActions.toggleSubPages(node.id))}
        />
      ) : (
        <BottomPlusButton
          className="node__btn node__btn--bottom"
          onClick={() => dispatch(pagesActions.addChildNode(node.id))}
        />
      )}

      {hasParent && (
        <DeleteNodeButton
          className="node__btn node__btn--delete"
          onClick={() => dispatch(pagesActions.deleteNode(node.id))}
        />
      )}
    </div>
  )
}

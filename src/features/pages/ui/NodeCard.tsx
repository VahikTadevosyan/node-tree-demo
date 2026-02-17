import type { CSSProperties, DragEvent, KeyboardEvent, MouseEvent, ReactNode } from 'react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import cn from 'classnames'
import type { Id, PageBlock } from '../model/types'
import './node-card.css'

import plusLarge from '../../../assets/icons/plus-large.png'
import plusLargeOutlined from '../../../assets/icons/plus-large-outlined.png'
import closeIcon from '../../../assets/icons/close.png'
import closeIconOutlined from '../../../assets/icons/close-outlined.png'

const BLOCK_DRAG_MIME = 'application/x-page-block'

type DragPayload = {
  fromNodeId: Id
  blockId: Id
}

type Props = {
  nodeId: Id
  onHeightChange?: (nodeId: Id, height: number) => void

  name: string
  blocks: PageBlock[]

  selected: boolean
  focused: boolean
  focusedBlockId: Id | null

  showAddBlock: boolean

  collapsed?: boolean
  style: CSSProperties
  onClick: () => void

  onStartEdit?: () => void
  onCommitEdit?: (nextName: string) => void
  onCancelEdit?: () => void

  onAddBlock?: () => void
  onStartEditBlock?: (blockId: Id) => void
  onCommitEditBlock?: (blockId: Id, nextName: string) => void
  onDeleteBlock?: (blockId: Id) => void

  onMoveBlock?: (fromNodeId: Id, toNodeId: Id, blockId: Id, toIndex: number) => void

  actions?: ReactNode
}

function readDragPayload(e: DragEvent): DragPayload | null {
  const dt = e.dataTransfer
  if (!dt) return null

  const raw = dt.getData(BLOCK_DRAG_MIME) || dt.getData('text/plain')
  if (!raw) return null

  try {
    const parsed = JSON.parse(raw) as DragPayload
    if (!parsed?.fromNodeId || !parsed?.blockId) return null
    return parsed
  } catch {
    return null
  }
}

export function NodeCard({
  nodeId,
  onHeightChange,

  name,
  blocks,

  selected,
  focused,
  focusedBlockId,

  showAddBlock,

  collapsed = false,
  style,
  onClick,
  onStartEdit,
  onCommitEdit,
  onCancelEdit,

  onAddBlock,
  onStartEditBlock,
  onCommitEditBlock,
  onDeleteBlock,

  onMoveBlock,

  actions,
}: Props) {
  const rootRef = useRef<HTMLDivElement | null>(null)

  const inputRef = useRef<HTMLInputElement | null>(null)
  const blockInputRef = useRef<HTMLInputElement | null>(null)

  const [addHover, setAddHover] = useState(false)
  const [closeHoverId, setCloseHoverId] = useState<Id | null>(null)

  const isDraggingRef = useRef(false)
  const dropTargetBlockIdRef = useRef<Id | null>(null)
  const dropTargetElRef = useRef<HTMLDivElement | null>(null)

  const focusedBlock = useMemo(() => {
    if (!focusedBlockId) return null
    return blocks.find((b) => b.id === focusedBlockId) ?? null
  }, [blocks, focusedBlockId])

  const clearDropTarget = useCallback(() => {
    if (dropTargetElRef.current) {
      dropTargetElRef.current.removeAttribute('data-drop-target')
    }
    dropTargetElRef.current = null
    dropTargetBlockIdRef.current = null
  }, [])

  const setDropTarget = useCallback((blockId: Id, el: HTMLDivElement) => {
    if (dropTargetBlockIdRef.current === blockId) return

    if (dropTargetElRef.current) {
      dropTargetElRef.current.removeAttribute('data-drop-target')
    }

    dropTargetBlockIdRef.current = blockId
    dropTargetElRef.current = el
    el.setAttribute('data-drop-target', 'true')
  }, [])

  const onDeleteHoverEnter = (blockId: Id) => () => {
    if (isDraggingRef.current) return
    setCloseHoverId(blockId)
  }

  const onDeleteHoverLeave = () => {
    if (isDraggingRef.current) return
    setCloseHoverId(null)
  }

  useEffect(() => {
    return () => {
      clearDropTarget()
    }
  }, [clearDropTarget])

  useEffect(() => {
    if (!onHeightChange) return
    const el = rootRef.current
    if (!el) return

    const report = () => {
      const h = el.getBoundingClientRect().height
      onHeightChange(nodeId, h)
    }

    report()

    const ro = new ResizeObserver(() => report())
    ro.observe(el)

    return () => {
      ro.disconnect()
    }
  }, [nodeId, onHeightChange])

  useEffect(() => {
    if (!focused) return
    queueMicrotask(() => {
      inputRef.current?.focus()
      inputRef.current?.select()
    })
  }, [focused])

  useEffect(() => {
    if (!focusedBlockId) return
    queueMicrotask(() => {
      blockInputRef.current?.focus()
      blockInputRef.current?.select()
    })
  }, [focusedBlockId])

  const commitNode = () => {
    if (!onCommitEdit) return
    const next = inputRef.current?.value ?? name
    onCommitEdit(next)
  }

  const cancelNode = () => {
    if (inputRef.current) inputRef.current.value = name
    onCancelEdit?.()
  }

  const commitBlock = () => {
    if (!focusedBlockId || !onCommitEditBlock) return
    const next = blockInputRef.current?.value ?? focusedBlock?.name ?? ''
    onCommitEditBlock(focusedBlockId, next)
  }

  const cancelBlock = () => {
    if (blockInputRef.current) blockInputRef.current.value = focusedBlock?.name ?? ''
    onCancelEdit?.()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (focused || focusedBlockId) return

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onClick()
    }
  }

  const onTitleClick = (e: MouseEvent<HTMLSpanElement>) => {
    e.stopPropagation()
    onClick()
    onStartEdit?.()
  }

  const onBlockClick = (blockId: Id) => (e: MouseEvent<HTMLDivElement>) => {
    if (isDraggingRef.current) return

    e.stopPropagation()
    onClick()
    onStartEditBlock?.(blockId)
  }

  const onAddBlockClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    onClick()
    onAddBlock?.()
  }

  const canShowBlockDelete = selected || !!focusedBlockId

  const onDragStartBlock = (blockId: Id) => (e: DragEvent<HTMLDivElement>) => {
    e.stopPropagation()
    isDraggingRef.current = true

    setCloseHoverId(null)
    clearDropTarget()

    const payload: DragPayload = { fromNodeId: nodeId, blockId }
    const raw = JSON.stringify(payload)

    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData(BLOCK_DRAG_MIME, raw)
    e.dataTransfer.setData('text/plain', raw)
  }

  const onDragEndAny = () => {
    isDraggingRef.current = false
    setCloseHoverId(null)
    clearDropTarget()
  }

  const onDragOverNode = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const onDragLeaveNode = () => {
    clearDropTarget()
  }

  const onDragOverBlock = (blockId: Id) => (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    e.dataTransfer.dropEffect = 'move'

    setDropTarget(blockId, e.currentTarget as HTMLDivElement)
  }

  const onDropOnNode = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()

    const payload = readDragPayload(e)
    if (!payload) {
      onDragEndAny()
      return
    }

    let toIndex = blocks.length
    const dropTargetBlockId = dropTargetBlockIdRef.current

    if (dropTargetBlockId) {
      const hoveredIndex = blocks.findIndex((b) => b.id === dropTargetBlockId)
      if (hoveredIndex >= 0) toIndex = hoveredIndex + 1
    }

    onMoveBlock?.(payload.fromNodeId, nodeId, payload.blockId, toIndex)

    onDragEndAny()
  }

  return (
    <div
      ref={rootRef}
      role="button"
      tabIndex={0}
      className={cn(
        'node',
        selected && 'node--selected',
        focused && 'node--focus',
        collapsed && 'node--collapsed',
      )}
      style={style}
      onClick={onClick}
      onKeyDown={onKeyDown}
      onDragOver={onDragOverNode}
      onDragLeave={onDragLeaveNode}
      onDrop={onDropOnNode}
    >
      {collapsed && <span className="node__stack" aria-hidden="true" />}

      {focused ? (
        <input
          key={`node-input-${nodeId}-${name}`}
          ref={inputRef}
          className="node__input"
          defaultValue={name}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              commitNode()
              return
            }
            if (e.key === 'Escape') {
              e.preventDefault()
              cancelNode()
            }
          }}
          onBlur={() => {
            commitNode()
          }}
        />
      ) : (
        <span className="node__title" onClick={onTitleClick}>
          {name}
        </span>
      )}

      {blocks.length > 0 && (
        <div className="node__blocks" onClick={(e) => e.stopPropagation()}>
          {blocks.map((b) => {
            const isBlockFocused = focusedBlockId === b.id

            return (
              <div
                key={b.id}
                className={cn('node__block', isBlockFocused && 'node__block--focused')}
                onClick={onBlockClick(b.id)}
                draggable={!isBlockFocused}
                onDragStart={onDragStartBlock(b.id)}
                onDragEnd={onDragEndAny}
                onDragOver={onDragOverBlock(b.id)}
              >
                {isBlockFocused ? (
                  <input
                    key={`block-input-${b.id}-${b.name}`}
                    ref={blockInputRef}
                    className="node__block-input"
                    defaultValue={focusedBlock?.name ?? b.name}
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        commitBlock()
                        return
                      }
                      if (e.key === 'Escape') {
                        e.preventDefault()
                        cancelBlock()
                      }
                    }}
                    onBlur={() => {
                      commitBlock()
                    }}
                  />
                ) : (
                  <span className="node__block-text">{b.name}</span>
                )}

                <button
                  type="button"
                  className={cn(
                    'node__block-delete',
                    canShowBlockDelete && 'node__block-delete--visible',
                  )}
                  aria-label="Delete block"
                  tabIndex={canShowBlockDelete ? 0 : -1}
                  onMouseEnter={onDeleteHoverEnter(b.id)}
                  onMouseLeave={onDeleteHoverLeave}
                  onClick={(e) => {
                    e.stopPropagation()
                    onDeleteBlock?.(b.id)
                  }}
                >
                  <img
                    className="node__block-delete-icon"
                    src={closeHoverId === b.id ? closeIconOutlined : closeIcon}
                    alt=""
                  />
                </button>
              </div>
            )
          })}
        </div>
      )}

      {showAddBlock && (
        <div className="node__add-block" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="node__add-block-btn"
            onClick={onAddBlockClick}
            onMouseEnter={() => setAddHover(true)}
            onMouseLeave={() => setAddHover(false)}
            aria-label="Add block"
          >
            <img
              className="node__add-block-icon"
              src={addHover ? plusLargeOutlined : plusLarge}
              alt=""
            />
          </button>
        </div>
      )}

      {actions}
    </div>
  )
}

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { RootState } from '../../../store/store'
import type { Id, PageNode } from '../model/types'
import { pagesActions } from '../model/pages.reducer'
import { buildLayout } from './layout'
import { NodeCard } from './NodeCard'
import { Connectors } from './Connectors'
import { NodeRow } from './NodeRow'

type Meta = { parentId: Id | null; index: number; siblingsCount: number }

function indexById(root: PageNode): Record<string, PageNode> {
  const map: Record<string, PageNode> = {}
  const stack: PageNode[] = [root]
  while (stack.length) {
    const n = stack.pop()!
    map[n.id] = n
    for (const child of n.subPages) stack.push(child)
  }
  return map
}

function buildMeta(root: PageNode): Record<string, Meta> {
  const meta: Record<string, Meta> = {}
  meta[root.id] = { parentId: null, index: 0, siblingsCount: 1 }

  const stack: PageNode[] = [root]
  while (stack.length) {
    const parent = stack.pop()!
    const count = parent.subPages.length

    parent.subPages.forEach((child, index) => {
      meta[child.id] = { parentId: parent.id, index, siblingsCount: count }
      stack.push(child)
    })
  }

  return meta
}

export function TreeView() {
  const dispatch = useDispatch()
  const root = useSelector((s: RootState) => s.pages.root)
  const selectedNodeId = useSelector((s: RootState) => s.pages.selectedNodeId)
  const focused = useSelector((s: RootState) => s.pages.focused)

  const nodeById = useMemo(() => indexById(root), [root])
  const metaById = useMemo(() => buildMeta(root), [root])

  const [heightById, setHeightById] = useState<Record<string, number>>({})

  const onHeightChange = useCallback((nodeId: Id, height: number) => {
    const next = Math.max(0, Math.round(height))
    setHeightById((prev) => {
      if (prev[nodeId] === next) return prev
      return { ...prev, [nodeId]: next }
    })
  }, [])

  const { nodes, edges, size } = buildLayout(root, { heightById })

  useEffect(() => {
    let t: ReturnType<typeof window.setTimeout> | null = null

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Element | null
      if (target?.closest?.('.node')) return

      if (t) window.clearTimeout(t)
      t = window.setTimeout(() => {
        dispatch(pagesActions.blurFocus())
        dispatch(pagesActions.selectNode(null))
      }, 0)
    }

    document.addEventListener('pointerdown', onPointerDown, true)
    return () => {
      if (t) window.clearTimeout(t)
      document.removeEventListener('pointerdown', onPointerDown, true)
    }
  }, [dispatch])

  const NODE_MIN_H = 64

  return (
    <div style={{ position: 'relative', width: size.width, height: size.height }}>
      <Connectors nodes={nodes} edges={edges} width={size.width} height={size.height} />

      {nodes.map((n) => {
        const node = nodeById[n.id]
        const meta = metaById[n.id]

        const isSelected = n.id === selectedNodeId
        const hasAnyFocus = focused.nodeId === n.id

        const isNodeNameFocused = hasAnyFocus && focused.field === 'nodeName'
        const focusedBlockId = hasAnyFocus && focused.field === 'blockName' ? focused.blockId : null

        const isCollapsed = !!node && node.subPages.length > 0 && node.showSubPages === false
        const showAddBlock = isSelected || hasAnyFocus

        return (
          <NodeCard
            key={n.id}
            nodeId={n.id}
            onHeightChange={onHeightChange}
            name={n.name}
            blocks={node?.pageBlocks ?? []}
            selected={isSelected}
            focused={isNodeNameFocused}
            focusedBlockId={focusedBlockId}
            showAddBlock={showAddBlock}
            collapsed={isCollapsed}
            style={{ left: n.x, top: n.y, width: n.width, minHeight: NODE_MIN_H }}
            onClick={() => dispatch(pagesActions.selectNode(n.id))}
            onStartEdit={() => {
              dispatch(pagesActions.selectNode(n.id))
              dispatch(pagesActions.focusNodeName(n.id))
            }}
            onAddBlock={() => {
              dispatch(pagesActions.addBlock(n.id))
            }}
            onStartEditBlock={(blockId) => {
              dispatch(pagesActions.selectNode(n.id))
              dispatch(pagesActions.focusBlockName(n.id, blockId))
            }}
            onCommitEditBlock={(blockId, nextName) => {
              const trimmed = nextName.trim()
              if (!trimmed) {
                dispatch(pagesActions.blurFocus())
                return
              }

              const current = node?.pageBlocks?.find((b) => b.id === blockId)
              if (current && trimmed !== current.name) {
                dispatch(pagesActions.renameBlock(n.id, blockId, trimmed))
              }

              dispatch(pagesActions.blurFocus())
            }}
            onDeleteBlock={(blockId) => {
              dispatch(pagesActions.deleteBlock(n.id, blockId))
            }}
            onMoveBlock={(fromNodeId, toNodeId, blockId, toIndex) => {
              dispatch(pagesActions.moveBlock(fromNodeId, toNodeId, blockId, toIndex))
              dispatch(pagesActions.blurFocus())
            }}
            onCommitEdit={(nextName) => {
              const trimmed = nextName.trim()
              if (!trimmed) {
                dispatch(pagesActions.blurFocus())
                return
              }

              if (node && trimmed !== node.name) {
                dispatch(pagesActions.renameNode(n.id, trimmed))
              }

              dispatch(pagesActions.blurFocus())
            }}
            onCancelEdit={() => {
              dispatch(pagesActions.blurFocus())
            }}
            actions={node && meta ? <NodeRow node={node} meta={meta} /> : null}
          />
        )
      })}
    </div>
  )
}

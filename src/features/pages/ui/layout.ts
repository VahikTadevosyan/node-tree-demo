import type { PageNode } from '../model/types'

export type PositionedNode = {
  id: string
  name: string
  depth: number
  x: number
  y: number
  width: number
  height: number
  parentId: string | null
}

const NODE_W = 152
const NODE_H = 64

const H_GAP = 56
const V_GAP = 100

const PADDING = 24

type Measure = {
  width: number
}

type BuildLayoutOptions = {
  heightById?: Record<string, number | undefined>
}

function getNodeHeight(nodeId: string, heightById?: Record<string, number | undefined>) {
  const h = heightById?.[nodeId]
  if (!h || Number.isNaN(h)) return NODE_H
  return Math.max(NODE_H, Math.round(h))
}

function measureTree(node: PageNode): Measure {
  // ✅ Если нода свернута — считаем как "лист": дети не участвуют в раскладке
  if (node.showSubPages === false || node.subPages.length === 0) {
    return { width: NODE_W }
  }

  const children = node.subPages.map(measureTree)
  const childrenWidth = children.reduce((sum, c) => sum + c.width, 0)
  const gaps = H_GAP * Math.max(0, children.length - 1)

  return { width: Math.max(NODE_W, childrenWidth + gaps) }
}

/**
 * Раскладка:
 * - родитель центрируется над суммарной шириной видимых детей
 * - дети располагаются слева направо
 * - по Y: учитываем реальную высоту нод в каждом depth-ряду
 */
export function buildLayout(root: PageNode, options: BuildLayoutOptions = {}) {
  const nodes: PositionedNode[] = []
  const edges: Array<{ from: string; to: string }> = []

  const { heightById } = options

  // базовый "зазор" между рядами сохраняем как раньше
  // раньше шаг по top был V_GAP, при NODE_H = 64 => gap = 24
  const ROW_GAP = Math.max(0, V_GAP - NODE_H)

  // 1) собираем максимальную высоту для каждого depth (только для видимых узлов)
  const rowHeights: Record<number, number> = {}
  let maxDepth = 0

  const collectRowHeights = (node: PageNode, depth: number) => {
    maxDepth = Math.max(maxDepth, depth)
    rowHeights[depth] = Math.max(rowHeights[depth] ?? 0, getNodeHeight(node.id, heightById))

    if (node.showSubPages === false || node.subPages.length === 0) return
    node.subPages.forEach((c) => collectRowHeights(c, depth + 1))
  }

  collectRowHeights(root, 0)

  // 2) рассчитываем Y для каждого depth с учётом высоты предыдущего ряда
  const yByDepth: number[] = []
  let yCursor = PADDING
  for (let d = 0; d <= maxDepth; d++) {
    yByDepth[d] = yCursor
    const rh = rowHeights[d] ?? NODE_H
    yCursor += rh + ROW_GAP
  }

  const m = measureTree(root)

  const place = (node: PageNode, depth: number, parentId: string | null, left: number) => {
    const measure = measureTree(node)

    const xCenter = left + measure.width / 2
    const x = xCenter - NODE_W / 2
    const y = yByDepth[depth] ?? PADDING + depth * (NODE_H + ROW_GAP)

    const height = getNodeHeight(node.id, heightById)

    nodes.push({
      id: node.id,
      name: node.name,
      depth,
      x,
      y,
      width: NODE_W,
      height,
      parentId,
    })

    if (parentId) edges.push({ from: parentId, to: node.id })

    if (node.showSubPages === false || node.subPages.length === 0) return

    const childMeasures = node.subPages.map(measureTree)
    const totalChildrenWidth =
      childMeasures.reduce((sum, c) => sum + c.width, 0) +
      H_GAP * Math.max(0, node.subPages.length - 1)

    let childLeft = xCenter - totalChildrenWidth / 2

    node.subPages.forEach((child, i) => {
      const cw = childMeasures[i].width
      place(child, depth + 1, node.id, childLeft)
      childLeft += cw + H_GAP
    })
  }

  const rootLeft = PADDING
  place(root, 0, null, rootLeft)

  const maxX = Math.max(...nodes.map((n) => n.x + n.width), 0) + PADDING
  const maxY = Math.max(...nodes.map((n) => n.y + n.height), 0) + PADDING

  return {
    nodes,
    edges,
    size: {
      width: Math.max(m.width + PADDING * 2, maxX),
      height: maxY,
    },
  }
}

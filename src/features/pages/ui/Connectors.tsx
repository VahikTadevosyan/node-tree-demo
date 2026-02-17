import type { PositionedNode } from './layout'

type Props = {
  nodes: PositionedNode[]
  edges: Array<{ from: string; to: string }>
  width: number
  height: number
}

export function Connectors({ nodes, edges, width, height }: Props) {
  const byId = new Map(nodes.map((n) => [n.id, n]))

  return (
    <svg
      width={width}
      height={height}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      {edges.map((e) => {
        const from = byId.get(e.from)
        const to = byId.get(e.to)
        if (!from || !to) return null

        const x1 = from.x + from.width / 2
        const y1 = from.y + from.height
        const x2 = to.x + to.width / 2
        const y2 = to.y

        const midY = (y1 + y2) / 2
        const d = `M ${x1} ${y1} V ${midY} H ${x2} V ${y2}`

        return (
          <path
            key={`${e.from}->${e.to}`}
            d={d}
            fill="none"
            stroke="rgba(0,0,0,0.65)"
            strokeWidth={2}
          />
        )
      })}
    </svg>
  )
}

import type { Id, PageNode } from '../../features/pages/model/types'

export function updateNodeById(
  root: PageNode,
  nodeId: Id,
  updater: (n: PageNode) => PageNode,
): PageNode {
  if (root.id === nodeId) return updater(root)

  if (root.subPages.length === 0) return root

  let changed = false

  const nextSubPages = root.subPages.map((child) => {
    const nextChild = updateNodeById(child, nodeId, updater)
    if (nextChild !== child) changed = true
    return nextChild
  })

  return changed ? { ...root, subPages: nextSubPages } : root
}

export function removeNodeById(root: PageNode, nodeId: Id): PageNode {
  if (root.subPages.length === 0) return root

  let changed = false

  const nextSubPages = root.subPages
    .filter((child) => {
      const keep = child.id !== nodeId
      if (!keep) changed = true
      return keep
    })
    .map((child) => {
      const nextChild = removeNodeById(child, nodeId)
      if (nextChild !== child) changed = true
      return nextChild
    })

  return changed ? { ...root, subPages: nextSubPages } : root
}

export function addChildToNode(root: PageNode, parentId: Id, child: PageNode): PageNode {
  return updateNodeById(root, parentId, (parent) => ({
    ...parent,
    showSubPages: true,
    subPages: [...parent.subPages, child],
  }))
}

export function findNodeById(root: PageNode, id: Id): PageNode | null {
  if (root.id === id) return root

  for (const child of root.subPages) {
    const found = findNodeById(child, id)
    if (found) return found
  }

  return null
}

export function addSiblingAfterNode(root: PageNode, nodeId: Id, sibling: PageNode): PageNode {
  if (root.subPages.length === 0) return root

  const idx = root.subPages.findIndex((c) => c.id === nodeId)
  if (idx !== -1) {
    return {
      ...root,
      subPages: [...root.subPages.slice(0, idx + 1), sibling, ...root.subPages.slice(idx + 1)],
    }
  }

  let changed = false

  const nextSubPages = root.subPages.map((child) => {
    const nextChild = addSiblingAfterNode(child, nodeId, sibling)
    if (nextChild !== child) changed = true
    return nextChild
  })

  return changed ? { ...root, subPages: nextSubPages } : root
}

export function addSiblingBeforeNode(root: PageNode, nodeId: Id, sibling: PageNode): PageNode {
  if (root.subPages.length === 0) return root

  const idx = root.subPages.findIndex((c) => c.id === nodeId)
  if (idx !== -1) {
    return {
      ...root,
      subPages: [...root.subPages.slice(0, idx), sibling, ...root.subPages.slice(idx)],
    }
  }

  let changed = false

  const nextSubPages = root.subPages.map((child) => {
    const nextChild = addSiblingBeforeNode(child, nodeId, sibling)
    if (nextChild !== child) changed = true
    return nextChild
  })

  return changed ? { ...root, subPages: nextSubPages } : root
}

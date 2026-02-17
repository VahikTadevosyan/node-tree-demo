export type Id = string

export type PageBlock = {
  id: Id
  name: string
}

export type PageNode = {
  id: Id
  name: string
  showSubPages: boolean
  pageBlocks: PageBlock[]
  subPages: PageNode[]
}

export type PagesState = {
  root: PageNode
  selectedNodeId: Id | null
  focused: {
    nodeId: Id | null
    field: 'nodeName' | 'blockName' | null
    blockId: Id | null
  }
}

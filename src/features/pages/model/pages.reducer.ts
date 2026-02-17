import type { AnyAction } from 'redux'
import type { Id, PageBlock, PageNode, PagesState } from './types'
import { initialRoot } from './pages.initial'
import {
  addChildToNode,
  addSiblingAfterNode,
  addSiblingBeforeNode,
  findNodeById,
  removeNodeById,
  updateNodeById,
} from '../../../shared/utils/tree'
import { createId } from '../../../shared/utils/id'

const SELECT_NODE = 'pages/SELECT_NODE'
const FOCUS_NODE_NAME = 'pages/FOCUS_NODE_NAME'
const FOCUS_BLOCK_NAME = 'pages/FOCUS_BLOCK_NAME'
const BLUR_FOCUS = 'pages/BLUR_FOCUS'

const RENAME_NODE = 'pages/RENAME_NODE'
const ADD_CHILD_NODE = 'pages/ADD_CHILD_NODE'
const ADD_SIBLING_NODE = 'pages/ADD_SIBLING_NODE'
const TOGGLE_SUBPAGES = 'pages/TOGGLE_SUBPAGES'
const DELETE_NODE = 'pages/DELETE_NODE'

const ADD_BLOCK = 'pages/ADD_BLOCK'
const RENAME_BLOCK = 'pages/RENAME_BLOCK'
const DELETE_BLOCK = 'pages/DELETE_BLOCK'
const MOVE_BLOCK = 'pages/MOVE_BLOCK'

export const pagesActions = {
  selectNode: (nodeId: Id | null) => ({ type: SELECT_NODE, payload: { nodeId } }),
  focusNodeName: (nodeId: Id) => ({ type: FOCUS_NODE_NAME, payload: { nodeId } }),
  focusBlockName: (nodeId: Id, blockId: Id) => ({
    type: FOCUS_BLOCK_NAME,
    payload: { nodeId, blockId },
  }),
  blurFocus: () => ({ type: BLUR_FOCUS }),

  renameNode: (nodeId: Id, name: string) => ({ type: RENAME_NODE, payload: { nodeId, name } }),
  addChildNode: (parentId: Id) => ({ type: ADD_CHILD_NODE, payload: { parentId } }),
  addSiblingNode: (nodeId: Id, side: 'left' | 'right') => ({
    type: ADD_SIBLING_NODE,
    payload: { nodeId, side },
  }),
  toggleSubPages: (nodeId: Id) => ({ type: TOGGLE_SUBPAGES, payload: { nodeId } }),
  deleteNode: (nodeId: Id) => ({ type: DELETE_NODE, payload: { nodeId } }),

  addBlock: (nodeId: Id) => ({ type: ADD_BLOCK, payload: { nodeId } }),
  renameBlock: (nodeId: Id, blockId: Id, name: string) => ({
    type: RENAME_BLOCK,
    payload: { nodeId, blockId, name },
  }),
  deleteBlock: (nodeId: Id, blockId: Id) => ({ type: DELETE_BLOCK, payload: { nodeId, blockId } }),

  moveBlock: (fromNodeId: Id, toNodeId: Id, blockId: Id, toIndex: number) => ({
    type: MOVE_BLOCK,
    payload: { fromNodeId, toNodeId, blockId, toIndex },
  }),
}

const initialState: PagesState = {
  root: initialRoot,
  selectedNodeId: null,
  focused: { nodeId: null, field: null, blockId: null },
}

function createNewPageNode(): PageNode {
  return {
    id: createId('p'),
    name: 'Page',
    showSubPages: true,
    pageBlocks: [],
    subPages: [],
  }
}

export function pagesReducer(state = initialState, action: AnyAction): PagesState {
  switch (action.type) {
    case SELECT_NODE: {
      const nodeId = action.payload.nodeId as Id | null

      const shouldBlur =
        nodeId === null || (state.focused.nodeId !== null && state.focused.nodeId !== nodeId)

      return {
        ...state,
        selectedNodeId: nodeId,
        focused: shouldBlur ? { nodeId: null, field: null, blockId: null } : state.focused,
      }
    }

    case FOCUS_NODE_NAME: {
      const nodeId = action.payload.nodeId as Id
      return {
        ...state,
        selectedNodeId: nodeId,
        focused: { nodeId, field: 'nodeName', blockId: null },
      }
    }

    case FOCUS_BLOCK_NAME: {
      const { nodeId, blockId } = action.payload as { nodeId: Id; blockId: Id }
      return {
        ...state,
        selectedNodeId: nodeId,
        focused: { nodeId, field: 'blockName', blockId },
      }
    }

    case BLUR_FOCUS:
      return { ...state, focused: { nodeId: null, field: null, blockId: null } }

    case RENAME_NODE: {
      const { nodeId, name } = action.payload as { nodeId: Id; name: string }
      return { ...state, root: updateNodeById(state.root, nodeId, (n) => ({ ...n, name })) }
    }

    case TOGGLE_SUBPAGES: {
      const { nodeId } = action.payload as { nodeId: Id }
      return {
        ...state,
        root: updateNodeById(state.root, nodeId, (n) => ({ ...n, showSubPages: !n.showSubPages })),
      }
    }

    case ADD_CHILD_NODE: {
      const { parentId } = action.payload as { parentId: Id }
      const child = createNewPageNode()
      const nextRoot = addChildToNode(state.root, parentId, child)

      return {
        ...state,
        root: nextRoot,
        selectedNodeId: null,
        focused: { nodeId: null, field: null, blockId: null },
      }
    }

    case ADD_SIBLING_NODE: {
      const { nodeId, side } = action.payload as { nodeId: Id; side: 'left' | 'right' }
      const sibling = createNewPageNode()

      const nextRoot =
        side === 'left'
          ? addSiblingBeforeNode(state.root, nodeId, sibling)
          : addSiblingAfterNode(state.root, nodeId, sibling)

      return {
        ...state,
        root: nextRoot,
        selectedNodeId: null,
        focused: { nodeId: null, field: null, blockId: null },
      }
    }

    case ADD_BLOCK: {
      const { nodeId } = action.payload as { nodeId: Id }
      const block: PageBlock = { id: createId('b'), name: 'New Block' }

      const nextRoot = updateNodeById(state.root, nodeId, (n) => ({
        ...n,
        pageBlocks: [...n.pageBlocks, block],
      }))

      return {
        ...state,
        root: nextRoot,
        selectedNodeId: nodeId,
        focused: { nodeId, field: 'blockName', blockId: block.id },
      }
    }

    case RENAME_BLOCK: {
      const { nodeId, blockId, name } = action.payload as { nodeId: Id; blockId: Id; name: string }

      const nextRoot = updateNodeById(state.root, nodeId, (n) => ({
        ...n,
        pageBlocks: n.pageBlocks.map((b) => (b.id === blockId ? { ...b, name } : b)),
      }))

      return { ...state, root: nextRoot }
    }

    case DELETE_BLOCK: {
      const { nodeId, blockId } = action.payload as { nodeId: Id; blockId: Id }

      const nextRoot = updateNodeById(state.root, nodeId, (n) => ({
        ...n,
        pageBlocks: n.pageBlocks.filter((b) => b.id !== blockId),
      }))

      const shouldClearFocus =
        state.focused.nodeId === nodeId &&
        state.focused.field === 'blockName' &&
        state.focused.blockId === blockId

      return {
        ...state,
        root: nextRoot,
        focused: shouldClearFocus ? { nodeId: null, field: null, blockId: null } : state.focused,
      }
    }

    case MOVE_BLOCK: {
      const { fromNodeId, toNodeId, blockId, toIndex } = action.payload as {
        fromNodeId: Id
        toNodeId: Id
        blockId: Id
        toIndex: number
      }

      const fromNode = findNodeById(state.root, fromNodeId)
      const toNode = findNodeById(state.root, toNodeId)
      if (!fromNode || !toNode) return state

      const block = fromNode.pageBlocks.find((b) => b.id === blockId)
      if (!block) return state

      if (fromNodeId === toNodeId) {
        const blocks = fromNode.pageBlocks
        const fromIndex = blocks.findIndex((b) => b.id === blockId)
        if (fromIndex === -1) return state

        const without = blocks.filter((_, i) => i !== fromIndex)

        let insertIndex = toIndex
        if (insertIndex > fromIndex) insertIndex -= 1

        insertIndex = Math.max(0, Math.min(insertIndex, without.length))

        const nextBlocks = [...without.slice(0, insertIndex), block, ...without.slice(insertIndex)]

        const nextRoot = updateNodeById(state.root, fromNodeId, (n) => ({
          ...n,
          pageBlocks: nextBlocks,
        }))

        return { ...state, root: nextRoot }
      }

      // перенос между нодами
      const rootWithout = updateNodeById(state.root, fromNodeId, (n) => ({
        ...n,
        pageBlocks: n.pageBlocks.filter((b) => b.id !== blockId),
      }))

      const toNodeAfter = findNodeById(rootWithout, toNodeId)
      if (!toNodeAfter) return state

      const insertIndex = Math.max(0, Math.min(toIndex, toNodeAfter.pageBlocks.length))

      const nextRoot = updateNodeById(rootWithout, toNodeId, (n) => ({
        ...n,
        pageBlocks: [
          ...n.pageBlocks.slice(0, insertIndex),
          block,
          ...n.pageBlocks.slice(insertIndex),
        ],
      }))

      return { ...state, root: nextRoot }
    }

    case DELETE_NODE: {
      const { nodeId } = action.payload as { nodeId: Id }
      const nextRoot = removeNodeById(state.root, nodeId)

      const nextSelected =
        state.selectedNodeId && findNodeById(nextRoot, state.selectedNodeId)
          ? state.selectedNodeId
          : null

      const nextFocused =
        state.focused.nodeId && findNodeById(nextRoot, state.focused.nodeId)
          ? state.focused
          : { nodeId: null, field: null, blockId: null }

      return { ...state, root: nextRoot, selectedNodeId: nextSelected, focused: nextFocused }
    }

    default:
      return state
  }
}

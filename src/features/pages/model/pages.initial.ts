import type { PageNode } from './types'

export const initialRoot: PageNode = {
  id: 'root',
  name: 'Main',
  showSubPages: true,
  pageBlocks: [],
  subPages: [
    {
      id: 'p-1',
      name: 'Page',
      showSubPages: true,
      pageBlocks: [{ id: 'b-1', name: 'Block' }],
      subPages: [],
    },
    {
      id: 'p-2',
      name: 'Page',
      showSubPages: true,
      pageBlocks: [],
      subPages: [],
    },
    {
      id: 'p-3',
      name: 'Page',
      showSubPages: true,
      pageBlocks: [],
      subPages: [],
    },
    {
      id: 'p-4',
      name: 'Page',
      showSubPages: true,
      pageBlocks: [],
      subPages: [
        {
          id: 'p-4-1',
          name: 'Page',
          showSubPages: true,
          pageBlocks: [],
          subPages: [],
        },
      ],
    },
  ],
}

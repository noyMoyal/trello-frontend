const { DEV, VITE_LOCAL } = import.meta.env

import { boardService as local } from './board.service.local'
import { boardService as remote } from './board.service.remote'

function getEmptyBoard() {
  return {
    _id: '',
    title: '',
    isStarred: false,
    style: { backgroundImage: '' },
    labels: [],
    members: [],
    groups: [],
    activities: [],
    collections: [],
    createdAt: 0,
    updatedAt: 0,
    lastActivityAt: 0,
  }
}

function getDefaultFilter() {
  return {
    txt: '',
    collection: '',
    sortField: 'lastActivityAt',
    sortDir: -1,
  }
}

const service = VITE_LOCAL === 'true' ? local : remote
export const boardService = { getEmptyBoard, getDefaultFilter, ...service }

if (DEV) window.boardService = boardService

export function getBoardBackgroundStyle(style = {}) {
  const { backgroundColor, backgroundImage, backgroundGradient } = style || {}
  return {
    backgroundColor: backgroundColor || '#0c66e4',
    backgroundImage: backgroundGradient || (backgroundImage
      ? (backgroundImage.startsWith('url(') ? backgroundImage : `url("${backgroundImage}")`)
      : undefined),
  }
}

export function getBoardActivityAt(board) {
  const times = [board.createdAt, board.updatedAt, board.lastActivityAt]
  for (const activity of board.activities || []) times.push(activity.createdAt)
  return Math.max(0, ...times.map(_getTimestamp))
}

export function normalizeCollections(collections = []) {
  if (!Array.isArray(collections)) return []
  const names = new Map()
  for (const collection of collections) {
    if (typeof collection !== 'string') continue
    const title = collection.trim()
    const key = title.toLowerCase()
    if (title && !names.has(key)) names.set(key, title)
  }
  return [...names.values()]
}

export function normalizeBoard(board) {
  return {
    ...board,
    collections: normalizeCollections(board.collections || []),
    createdAt: _getTimestamp(board.createdAt),
    updatedAt: _getTimestamp(board.updatedAt),
    lastActivityAt: getBoardActivityAt(board),
  }
}

export function prepareBoardForSave(board, previousBoard) {
  const boardToSave = normalizeBoard(board)
  const now = Date.now()
  if (!previousBoard) {
    return { ...boardToSave, createdAt: now, updatedAt: now, lastActivityAt: now }
  }

  const previous = normalizeBoard(previousBoard)
  const contentFields = ['title', 'style', 'groups', 'labels', 'members', 'activities']
  const hasChanges = contentFields.some(field =>
    JSON.stringify(board[field] ?? null) !== JSON.stringify(previousBoard[field] ?? null),
  )
  return {
    ...boardToSave,
    createdAt: previous.createdAt,
    updatedAt: hasChanges ? now : previous.updatedAt,
    lastActivityAt: hasChanges ? Math.max(now, previous.lastActivityAt, boardToSave.lastActivityAt) : previous.lastActivityAt,
  }
}

export function filterBoards(boards, filterBy = {}) {
  const txt = (filterBy.txt || '').trim().toLowerCase()
  const collection = (filterBy.collection || '').trim().toLowerCase()
  const filteredBoards = boards.filter(board =>
    board.title.toLowerCase().includes(txt) &&
    (!collection || normalizeCollections(board.collections).some(title => title.toLowerCase() === collection)),
  )
  const sortDir = +filterBy.sortDir === 1 ? 1 : -1
  if (filterBy.sortField === 'title') {
    filteredBoards.sort((a, b) => a.title.localeCompare(b.title) * sortDir)
  } else if (filterBy.sortField === 'lastActivityAt') {
    filteredBoards.sort((a, b) =>
      (getBoardActivityAt(a) - getBoardActivityAt(b)) * sortDir || a.title.localeCompare(b.title),
    )
  }
  return filteredBoards
}

export function getBoardCollections(boards) {
  return normalizeCollections(boards.flatMap(board => board.collections || []))
    .sort((a, b) => a.localeCompare(b))
}

function _getTimestamp(value) {
  if (!value) return 0
  const timestamp = typeof value === 'number' ? value : Date.parse(value)
  return Number.isFinite(timestamp) && timestamp > 0 ? timestamp : 0
}

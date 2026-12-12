import { httpService } from '../http.service'
import { filterBoards, normalizeBoard, prepareBoardForSave } from './board.util'

export const boardService = {
  query,
  getById,
  save,
  remove,
  updateTask,
}
async function query(filterBy = { txt: '' }) {
  const boards = await httpService.get('board')
  return filterBoards(boards.map(normalizeBoard), filterBy)
}

async function getById(boardId) {
  const board = await httpService.get(`board/${boardId}`)
  return normalizeBoard(board)
}

async function remove(boardId) {
  return httpService.delete(`board/${boardId}`)
}

async function save(board) {
  var savedBoard
  if (board._id) {
    const previousBoard = await getById(board._id)
    savedBoard = await httpService.put(
      `board/${board._id}`,
      prepareBoardForSave(board, previousBoard),
    )
  } else {
    savedBoard = await httpService.post('board', prepareBoardForSave(board))
  }
  return normalizeBoard(savedBoard)
}

async function updateTask(boardId, groupId, task, activityTitle) {
  return httpService.put(`board/${boardId}/group/${groupId}/task/${task.id}`, {
    task,
    activityTitle,
  })
}

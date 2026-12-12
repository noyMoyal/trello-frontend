export const SET_BOARDS = 'SET_BOARDS'
export const SET_BOARD = 'SET_BOARD'
export const REMOVE_BOARD = 'REMOVE_BOARD'
export const ADD_BOARD = 'ADD_BOARD'
export const UPDATE_BOARD = 'UPDATE_BOARD'
export const UPDATE_TASK = 'UPDATE_TASK'

const initialState = {
  boards: [],
  board: null,
}

export function boardReducer(state = initialState, action) {
  var newState = state
  var boards
  switch (action.type) {
    case SET_BOARDS:
      newState = { ...state, boards: action.boards }
      break
    case SET_BOARD:
      newState = { ...state, board: action.board }
      break
    case REMOVE_BOARD:
      const lastRemovedBoard = state.boards.find(
        (board) => board._id === action.boardId,
      )
      boards = state.boards.filter((board) => board._id !== action.boardId)
      newState = { ...state, boards, lastRemovedBoard }
      break
    case ADD_BOARD:
      newState = { ...state, boards: [...state.boards, action.board] }
      break
    case UPDATE_BOARD:
      boards = state.boards.map((board) =>
        board._id === action.board._id ? action.board : board,
      )
      newState = { ...state, boards, board: action.board }
      break
    case UPDATE_TASK:
      const board = { ...state.board }
      board.groups = state.board.groups.map((group) => {
        if (group.id !== action.groupId) return group
        const updatedGroup = { ...group }
        updatedGroup.tasks = group.tasks.map((task) =>
          task.id !== action.task.id ? task : action.task,
        )
        return updatedGroup
      })
      board.activities = [...(board.activities || []), action.activity]
      newState = { ...state, board }
      break

    default:
  }
  return newState
}

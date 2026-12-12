import { useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'

import { updateTask } from '../store/actions/board.actions'
import { showErrorMsg } from '../services/event-bus.service'
import { TaskEdit } from '../cmps/task/TaskEdit'

export function TaskDetails() {
  const { boardId, groupId, taskId } = useParams()
  const board = useSelector((storeState) => storeState.boardModule.board)
  const navigate = useNavigate()

  const group = board?.groups.find((group) => group.id === groupId)
  const task = group?.tasks.find((task) => task.id === taskId)

  function onClose() {
    navigate(`/board/${boardId}`)
  }

  async function onSave(updatedTask) {
    try {
      await updateTask(
        boardId,
        groupId,
        updatedTask,
        `updated ${updatedTask.title}`,
      )
      onClose()
    } catch (err) {
      showErrorMsg('Cannot save card')
    }
  }

  if (!task) return null

  return (
    <TaskEdit task={task} board={board} onSave={onSave} onClose={onClose} />
  )
}

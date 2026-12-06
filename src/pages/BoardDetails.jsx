import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'

import { showErrorMsg } from '../services/event-bus.service'
import { loadBoard, updateBoard } from '../store/actions/board.actions'
import { makeId } from '../services/util.service'
import { getBoardBackgroundStyle } from '../services/board/board.util'
import { BoardGroup } from '../cmps/BoardGroup'
import { BoardHeader } from '../cmps/BoardHeader'
import { TaskEdit } from '../cmps/task/TaskEdit'

export function BoardDetails() {
  const { boardId } = useParams()
  const board = useSelector((storeState) => storeState.boardModule.board)
  const [selectedTask, setSelectedTask] = useState(null)
  const [isAddingGroup, setIsAddingGroup] = useState(false)
  const [groupTitle, setGroupTitle] = useState('')

  useEffect(() => {
    loadBoard(boardId)
  }, [boardId])

  async function onAddTask(groupId, title) {
    const task = { id: makeId(), title }
    const groups = board.groups.map((group) =>
      group.id === groupId
        ? { ...group, tasks: [...group.tasks, task] }
        : group,
    )

    try {
      await updateBoard({ ...board, groups })
    } catch (err) {
      showErrorMsg('Cannot add card')
    }
  }

  async function onRemoveTask(taskId) {
    const groups = board.groups.map((group) => ({
      ...group,
      tasks: group.tasks.filter((task) => task.id !== taskId),
    }))

    try {
      await updateBoard({ ...board, groups })
    } catch (err) {
      showErrorMsg('Cannot remove card')
    }
  }

  async function onAddGroup(ev) {
    ev.preventDefault()
    if (!groupTitle) return

    const group = { id: makeId(), title: groupTitle, style: {}, tasks: [] }
    const groups = [...board.groups, group]

    try {
      await updateBoard({ ...board, groups })
      setGroupTitle('')
    } catch (err) {
      showErrorMsg('Cannot add list')
    }
  }

  async function onRemoveGroup(groupId) {
    const groups = board.groups.filter((group) => group.id !== groupId)

    try {
      await updateBoard({ ...board, groups })
    } catch (err) {
      showErrorMsg('Cannot remove group')
    }
  }

  async function onToggleStar() {
    try {
      await updateBoard({ ...board, isStarred: !board.isStarred })
    } catch (err) {
      showErrorMsg('Cannot star board')
    }
  }

  async function onSaveTask(updatedTask) {
    const updatedBoard = {
      ...board,
      groups: board.groups.map((group) => ({
        ...group,
        tasks: group.tasks.map((task) =>
          task.id === updatedTask.id ? updatedTask : task,
        ),
      })),
    }

    try {
      await updateBoard(updatedBoard)
      setSelectedTask(null)
    } catch (err) {
      showErrorMsg('Cannot save card')
    }
  }

  if (!board) return <div>Loading...</div>

  return (
    <section className="board-details" style={getBoardBackgroundStyle(board.style)}>
      <BoardHeader board={board} onToggleStar={onToggleStar} />
      <section className="group-container">
        {board.groups.map((group) => (
          <BoardGroup
            key={group.id}
            group={group}
            labels={board.labels}
            members={board.members}
            onAddTask={onAddTask}
            onSelectTask={setSelectedTask}
            onRemoveTask={onRemoveTask}
            onSaveTask={onSaveTask}
            onRemoveGroup={onRemoveGroup}
          />
        ))}
        {isAddingGroup ? (
          <form className="add-form add-group-form" onSubmit={onAddGroup}>
            <input
              autoFocus
              value={groupTitle}
              onChange={(ev) => setGroupTitle(ev.target.value)}
              placeholder="Enter list name..."
            />
            <button className="btn-primary">Add list</button>
            <button
              type="button"
              className="btn-subtle"
              onClick={() => setIsAddingGroup(false)}
            >
              x
            </button>
          </form>
        ) : (
          <button className="btn-subtle" onClick={() => setIsAddingGroup(true)}>
            + Add another list
          </button>
        )}
      </section>

      {selectedTask && (
        <TaskEdit
          task={selectedTask}
          board={board}
          onSave={onSaveTask}
          onClose={() => setSelectedTask(null)}
        />
      )}
    </section>
  )
}

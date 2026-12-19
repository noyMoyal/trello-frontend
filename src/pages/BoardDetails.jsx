import { useEffect, useState } from 'react'
import { Outlet, useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'

import { showErrorMsg } from '../services/event-bus.service'
import { loadBoard, updateBoard } from '../store/actions/board.actions'
import { makeId } from '../services/util.service'
import { getBoardBackgroundStyle } from '../services/board/board.util'
import { BoardGroup } from '../cmps/BoardGroup'
import { BoardHeader } from '../cmps/BoardHeader'

export function BoardDetails() {
  const { boardId } = useParams()
  const board = useSelector((storeState) => storeState.boardModule.board)
  const navigate = useNavigate()
  const [isAddingGroup, setIsAddingGroup] = useState(false)
  const [groupTitle, setGroupTitle] = useState('')
  const [filterBy, setFilterBy] = useState({ txt: '', memberIds: [] })

  useEffect(() => {
    loadBoard(boardId)
  }, [boardId])

  function onSelectTask(groupId, taskId) {
    navigate(`group/${groupId}/task/${taskId}`)
  }

  function getTasksToShow(tasks) {
    const regExp = new RegExp(filterBy.txt, 'i')
    return tasks.filter((task) => {
      const labelTitles = board.labels
        .filter((label) => task.labelIds?.includes(label.id))
        .map((label) => label.title)

      const isTxtMatch =
        regExp.test(task.title) ||
        labelTitles.some((title) => regExp.test(title))

      const isMemberMatch =
        !filterBy.memberIds.length ||
        task.memberIds?.some((id) => filterBy.memberIds.includes(id))

      return isTxtMatch && isMemberMatch
    })
  }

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

  async function onChangeGroupColor(groupId, color) {
    const groups = board.groups.map((group) =>
      group.id === groupId
        ? { ...group, style: { ...group.style, backgroundColor: color } }
        : group,
    )

    try {
      await updateBoard({ ...board, groups })
    } catch (err) {
      showErrorMsg('Cannot change list color')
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
    } catch (err) {
      showErrorMsg('Cannot save card')
    }
  }

  if (!board) return <div>Loading...</div>

  return (
    <section
      className="board-details"
      style={getBoardBackgroundStyle(board.style)}
    >
      <BoardHeader
        board={board}
        onToggleStar={onToggleStar}
        filterBy={filterBy}
        setFilterBy={setFilterBy}
      />
      <section className="group-container">
        {board.groups.map((group) => (
          <BoardGroup
            key={group.id}
            group={{ ...group, tasks: getTasksToShow(group.tasks) }}
            labels={board.labels}
            members={board.members}
            onAddTask={onAddTask}
            onSelectTask={onSelectTask}
            onRemoveTask={onRemoveTask}
            onSaveTask={onSaveTask}
            onRemoveGroup={onRemoveGroup}
            onChangeGroupColor={onChangeGroupColor}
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

      <Outlet />
    </section>
  )
}

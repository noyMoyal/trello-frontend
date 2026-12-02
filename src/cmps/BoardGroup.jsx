import { useState } from 'react'
import { TaskPreview } from './TaskPreview'

export function BoardGroup({
  group,
  labels,
  members,
  onAddTask,
  onSelectTask,
  onRemoveTask,
  onRemoveGroup,
}) {
  const [isAddingTask, setIsAddingTask] = useState(false)
  const [taskTitle, setTaskTitle] = useState('')

  function onSubmitTask(ev) {
    ev.preventDefault()
    if (!taskTitle) return
    onAddTask(group.id, taskTitle)
    setTaskTitle('')
  }
  function onKeyDownTask(ev) {
    if (ev.key === 'Enter' && !ev.shiftKey) onSubmitTask(ev)
  }

  return (
    <section className="group">
      <h4>{group.title}</h4>
      <button className="btn-subtle" onClick={() => onRemoveGroup(group.id)}>x</button>
      <section className="task-list">
        {group.tasks.map((task) => (
          <TaskPreview
            key={task.id}
            task={task}
            labels={labels}
            members={members}
            onSelectTask={onSelectTask}
            onRemoveTask={onRemoveTask}
          />
        ))}
      </section>
      {isAddingTask ? (
        <form className="add-task-form" onSubmit={onSubmitTask}>
          <textarea
            autoFocus
            value={taskTitle}
            onChange={(ev) => setTaskTitle(ev.target.value)}
            onKeyDown={onKeyDownTask}
            placeholder="Enter a title or paste a link"
          />
          <button className="btn-primary">Add card</button>
          <button type="button" className="btn-subtle" onClick={() => setIsAddingTask(false)}>
            x
          </button>
        </form>
      ) : (
        <button className="btn-subtle" onClick={() => setIsAddingTask(true)}>+ Add a card</button>
      )}
    </section>
  )
}

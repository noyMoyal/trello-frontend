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
  return (
    <section className="group">
      <h4>{group.title}</h4>
      <button onClick={() => onRemoveGroup(group.id)}>x</button>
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
      {isAddingTask ? (
        <form className="add-task-form" onSubmit={onSubmitTask}>
          <input
            autoFocus
            value={taskTitle}
            onChange={(ev) => setTaskTitle(ev.target.value)}
            placeholder="Enter a title for this card..."
          />
          <button className="btn-add">Add card</button>
          <button type="button" onClick={() => setIsAddingTask(false)}>
            x
          </button>
        </form>
      ) : (
        <button onClick={() => setIsAddingTask(true)}>+ Add a card</button>
      )}
    </section>
  )
}

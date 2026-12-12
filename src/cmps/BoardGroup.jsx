import { useState } from 'react'
import { Ellipsis, X } from 'lucide-react'
import { TaskPreview } from './TaskPreview'

export function BoardGroup({
  group,
  labels,
  members,
  onAddTask,
  onSelectTask,
  onRemoveTask,
  onSaveTask,
  onRemoveGroup,
}) {
  const [isAddingTask, setIsAddingTask] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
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
      <header className="group-header">
        <h4>{group.title}</h4>
        <button
          className={`btn-subtle btn-menu ${isMenuOpen ? 'open' : ''}`}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <Ellipsis size={16} />
        </button>

        {isMenuOpen && (
          <>
            <div
              className="backdrop"
              onClick={() => setIsMenuOpen(false)}
            ></div>
            <section className="list-actions">
              <h2>List actions</h2>
              <button
                className="btn-subtle btn-close"
                onClick={() => setIsMenuOpen(false)}
              >
                <X size={16} />
              </button>
              <button
                className="btn-subtle btn-delete"
                onClick={() => onRemoveGroup(group.id)}
              >
                Delete list
              </button>
            </section>
          </>
        )}
      </header>
      <section className="task-list">
        {group.tasks.map((task) => (
          <TaskPreview
            key={task.id}
            task={task}
            labels={labels}
            members={members}
            onSelectTask={(task) => onSelectTask(group.id, task.id)}
            onRemoveTask={onRemoveTask}
            onSaveTask={onSaveTask}
          />
        ))}
      </section>
      {isAddingTask ? (
        <form className="add-form" onSubmit={onSubmitTask}>
          <textarea
            autoFocus
            value={taskTitle}
            onChange={(ev) => setTaskTitle(ev.target.value)}
            onKeyDown={onKeyDownTask}
            placeholder="Enter a title or paste a link"
          />
          <button className="btn-primary">Add card</button>
          <button
            type="button"
            className="btn-subtle"
            onClick={() => setIsAddingTask(false)}
          >
            x
          </button>
        </form>
      ) : (
        <button className="btn-subtle" onClick={() => setIsAddingTask(true)}>
          + Add a card
        </button>
      )}
    </section>
  )
}

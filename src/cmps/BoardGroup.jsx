import { useState } from 'react'
import { Ellipsis, X } from 'lucide-react'
import { TaskPreview } from './TaskPreview'

const listColors = [
  '#baf3db',
  '#f8e6a0',
  '#fedec8',
  '#ffd5d2',
  '#dfd8fd',
  '#cce0ff',
  '#c6edfb',
  '#d3f1a7',
  '#fdd0ec',
  '#dcdfe4',
]

export function BoardGroup({
  group,
  labels,
  members,
  onAddTask,
  onSelectTask,
  onRemoveTask,
  onSaveTask,
  onRemoveGroup,
  onChangeGroupColor,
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
    <section
      className={`group ${group.style?.backgroundColor ? 'has-color' : ''}`}
      style={{ backgroundColor: group.style?.backgroundColor }}
    >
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
              <h3>Change list color</h3>
              <ul className="list-colors">
                {listColors.map((color) => (
                  <li key={color}>
                    <button
                      className={
                        color === group.style?.backgroundColor ? 'selected' : ''
                      }
                      style={{ backgroundColor: color }}
                      onClick={() => onChangeGroupColor(group.id, color)}
                    />
                  </li>
                ))}
              </ul>
              <button
                className="btn-subtle btn-remove-color"
                onClick={() => onChangeGroupColor(group.id, null)}
              >
                Remove color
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

import { useState } from 'react'
import { Check, Ellipsis, X } from 'lucide-react'
import { TaskPreview } from './TaskPreview'

const listColors = [
  { swatch: '#4bce97', bg: '#baf3db' },
  { swatch: '#eed12b', bg: '#f8e6a0' },
  { swatch: '#fca700', bg: '#fedec8' },
  { swatch: '#f87168', bg: '#ffd5d2' },
  { swatch: '#c97cf4', bg: '#dfd8fd' },
  { swatch: '#669df1', bg: '#cce0ff' },
  { swatch: '#6cc3e0', bg: '#c6edfb' },
  { swatch: '#94c748', bg: '#d3f1a7' },
  { swatch: '#e774bb', bg: '#fdd0ec' },
  { swatch: '#8c8f97', bg: '#dcdfe4' },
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
                {listColors.map(({ swatch, bg }) => (
                  <li key={bg}>
                    <button
                      style={{ backgroundColor: swatch }}
                      onClick={() => onChangeGroupColor(group.id, bg)}
                    >
                      {bg === group.style?.backgroundColor && (
                        <Check size={16} />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
              <button
                className="btn-subtle btn-remove-color"
                disabled={!group.style?.backgroundColor}
                onClick={() => onChangeGroupColor(group.id, null)}
              >
                <X size={16} /> Remove color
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

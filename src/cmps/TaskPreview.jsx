import { useState } from 'react'
import { Pencil, CreditCard, Trash2,SquareCheckBig, Clock } from 'lucide-react'
import {
  getTextColor,
  getInitials,
  getMemberColor,
} from '../services/util.service'

export function TaskPreview({
  task,
  labels,
  members,
  onSelectTask,
  onRemoveTask,
  onSaveTask,
}) {
  const taskLabels = labels.filter((label) => task.labelIds?.includes(label.id))
  const taskMembers = members.filter((member) =>
    task.memberIds?.includes(member._id),
  )
  const todos = task.checklists?.flatMap((checklist) => checklist.todos) || []
  const doneCount = todos.filter((todo) => todo.isDone).length
  const [menuPos, setMenuPos] = useState(null)
  const [title, setTitle] = useState(task.title)

  function onOpenMenu(ev) {
    ev.stopPropagation()
    const rect = ev.currentTarget.parentElement.getBoundingClientRect()
    setMenuPos({ top: rect.top, left: rect.left, width: rect.width })
    setTitle(task.title)
  }

  function onCloseMenu(ev) {
    ev.stopPropagation()
    setMenuPos(null)
  }

  function onSaveTitle(ev) {
    ev.preventDefault()
    if (!title) return
    onSaveTask({ ...task, title })
    setMenuPos(null)
  }

  return (
    <article className="task" onClick={() => onSelectTask(task)}>
      {task.style?.backgroundColor && (
        <div
          className="task-preview-cover"
          style={{ backgroundColor: task.style?.backgroundColor }}
        />
      )}

      {taskLabels.length > 0 && (
        <ul className="task-labels">
          {taskLabels.map((label) => (
            <li
              key={label.id}
              title={label.title}
              style={{
                backgroundColor: label.color,
                color: getTextColor(label.color),
              }}
            >
              {label.title}
            </li>
          ))}
        </ul>
      )}

      <p>{task.title}</p>
      {task.description && (
        <p className="task-description">{task.description}</p>
      )}
      <ul className="task-badges">
        {task.dueDate && (
          <li>
            <Clock size={14} />
            {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </li>
        )}
   
        {todos.length > 0 && (
          <li>
            <SquareCheckBig size={14} />
            {doneCount}/{todos.length}
          </li>
        )}
      </ul>
      {taskMembers.length > 0 && (
        <ul className="task-members">
          {taskMembers.map((member) => (
            <li
              key={member._id}
              title={member.fullname}
              style={{ backgroundColor: getMemberColor(member._id) }}
            >
              {member.imgUrl ? <img src={member.imgUrl} alt="" /> : getInitials(member.fullname)}
            </li>
          ))}
        </ul>
      )}

      <button className="btn-edit" onClick={onOpenMenu}>
        <Pencil size={16} />
      </button>

      {menuPos && (
        <>
          <div className="backdrop" onClick={onCloseMenu}></div>

          <section
            className="quick-edit"
            style={{ top: menuPos.top, left: menuPos.left }}
            onClick={(ev) => ev.stopPropagation()}
          >
            <form
              className="add-form"
              style={{ width: menuPos.width }}
              onSubmit={onSaveTitle}
            >
              <textarea
                autoFocus
                value={title}
                onChange={(ev) => setTitle(ev.target.value)}
                onFocus={(ev) => ev.target.select()}
              />

              <button className="btn-primary">Save</button>
            </form>

            <section className="card-actions">
              <button
                onClick={() => {
                  setMenuPos(null)
                  onSelectTask(task)
                }}
              >
                <CreditCard size={16} /> Open card
              </button>

              <button onClick={() => onRemoveTask(task.id)}>
                <Trash2 size={16} /> Delete
              </button>
            </section>
          </section>
        </>
      )}
    </article>
  )
}

import { useState } from 'react'
import { Pencil, CreditCard, Trash2 } from 'lucide-react'

export function TaskPreview({
  task,
  labels,
  members,
  onSelectTask,
  onRemoveTask,
}) {
  const taskLabels = labels.filter((label) => task.labelIds?.includes(label.id))
  const [menuPos, setMenuPos] = useState(null)

  function onOpenMenu(ev) {
    ev.stopPropagation()
    const rect = ev.currentTarget.parentElement.getBoundingClientRect()
    setMenuPos({ top: rect.top, left: rect.right + 8 })
  }

  function onCloseMenu(ev) {
    ev.stopPropagation()
    setMenuPos(null)
  }

  return (
    <article className="task" onClick={() => onSelectTask(task)}>
      {taskLabels.length > 0 && (
        <ul className="task-labels">
          {taskLabels.map((label) => (
            <li
              key={label.id}
              title={label.title}
              style={{ backgroundColor: label.color }}
            ></li>
          ))}
        </ul>
      )}
      <p>{task.title}</p>
      <button className="btn-edit" onClick={onOpenMenu}>
        <Pencil size={16} />
      </button>
      {menuPos && (
        <>
          <div className="backdrop" onClick={onCloseMenu}></div>
          <section
            className="card-actions"
            style={menuPos}
            onClick={(ev) => ev.stopPropagation()}
          >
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
        </>
      )}
    </article>
  )
}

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
      <button onClick={() => onAddTask(group.id)}>+ Add a card</button>
    </section>
  )
}

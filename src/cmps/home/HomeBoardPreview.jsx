import { Check, MoreHorizontal, Plus, Star } from 'lucide-react'

const groups = [
    {
        title: 'To do',
        tasks: [
            { title: 'Gather a little inspiration', label: 'Ideas', color: 'purple', members: ['JL', 'AM'] },
            { title: 'Write the launch announcement', label: 'Content', color: 'blue', members: ['SK'] },
            { title: 'Plan the finishing touches', label: 'Design', color: 'pink', members: [] },
        ],
    },
    {
        title: 'In progress',
        tasks: [
            { title: 'Bring the new homepage to life', label: 'Design', color: 'pink', members: ['AM', 'SK'], cover: true },
            { title: 'Get the team’s feedback', label: 'Team', color: 'teal', members: ['JL'] },
        ],
    },
    {
        title: 'Done',
        tasks: [
            { title: 'Find our direction', label: 'Ideas', color: 'purple', members: ['JL'], isDone: true },
            { title: 'Make a plan together', label: 'Team', color: 'teal', members: ['AM'], isDone: true },
        ],
    },
]

export function HomeBoardPreview() {
    return (
        <figure className="home-board-preview" aria-label="Example project board with To do, In progress, and Done lists">
            <div className="home-board-toolbar">
                <span className="home-preview-mark" aria-hidden="true"><span /><span /><span /></span>
                <span>Workspace</span>
                <MoreHorizontal size={18} aria-hidden="true" />
            </div>
            <figcaption>
                <strong>Something great is taking shape</strong>
                <Star size={16} fill="currentColor" aria-hidden="true" />
            </figcaption>
            <div className="home-preview-groups">
                {groups.map(group => (
                    <div className="home-preview-group" key={group.title}>
                        <div className="home-preview-group-title">
                            <strong>{group.title}</strong>
                            <MoreHorizontal size={16} aria-hidden="true" />
                        </div>
                        {group.tasks.map(task => (
                            <div className="home-preview-task" key={task.title}>
                                {task.cover && <div className="home-preview-cover" aria-hidden="true"><span /><span /><span /></div>}
                                <div className="home-preview-task-content">
                                    <span className={`home-preview-label ${task.color}`}>{task.label}</span>
                                    <p>{task.title}</p>
                                    <div className="home-preview-task-meta">
                                        {task.isDone && <span className="home-preview-done"><Check size={12} aria-hidden="true" /> Done</span>}
                                        <div className="home-preview-members" aria-hidden="true">
                                            {task.members.map(member => <span key={member}>{member}</span>)}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                        <span className="home-preview-add"><Plus size={14} aria-hidden="true" /> Add a card</span>
                    </div>
                ))}
            </div>
            <div className="home-board-status"><span /> A clear plan. A shared view. Your next big thing.</div>
        </figure>
    )
}

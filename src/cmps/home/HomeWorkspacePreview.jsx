import PropTypes from 'prop-types'
import { LayoutGrid, Search, Star } from 'lucide-react'

const boards = [
    { title: 'Website launch', color: 'blue', collection: 'Design', isStarred: true },
    { title: 'A little inspiration', color: 'purple', collection: 'Design', isStarred: false },
    { title: 'Team plans', color: 'teal', collection: 'Team', isStarred: true },
    { title: 'The next big idea', color: 'orange', collection: 'Team', isStarred: false },
]

export function HomeWorkspacePreview({ feature }) {
    const visibleBoards = feature === 'starred' ? boards.filter(board => board.isStarred) : boards
    const title = feature === 'starred' ? 'Starred boards' : 'Your Workspace'

    return (
        <div className="home-workspace-preview" role="region" aria-label={`${title} example`}>
            <div className="home-workspace-toolbar">
                <LayoutGrid size={18} aria-hidden="true" />
                <strong>{title}</strong>
                <Search size={16} aria-hidden="true" />
            </div>
            <div className="home-workspace-filters">
                <span>{feature === 'collections' ? 'Organized by collection' : 'Most recently active'}</span>
                <span>{visibleBoards.length} boards</span>
            </div>
            <div className="home-workspace-boards">
                {visibleBoards.map(board => (
                    <div className={`home-workspace-board ${board.color}`} key={board.title}>
                        <strong>{board.title}</strong>
                        {feature === 'collections' && <span className="home-workspace-collection">{board.collection}</span>}
                        {board.isStarred && <Star size={14} fill="currentColor" aria-label="Starred" />}
                    </div>
                ))}
            </div>
            <p>Everything you’re working on, right where you need it.</p>
        </div>
    )
}

HomeWorkspacePreview.propTypes = {
    feature: PropTypes.oneOf(['boards', 'collections', 'starred']).isRequired,
}

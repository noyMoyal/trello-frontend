import PropTypes from 'prop-types'
import { Moon, Sun } from 'lucide-react'
import { WorkspaceHeader } from './WorkspaceHeader'
import { WorkspaceIcon } from './WorkspaceIcon'

export function WorkspaceSidebar({
  view,
  onSetView,
  onCreateBoard,
  isOpen,
  onCloseSidebar,
  onPointerEnter,
  onPointerLeave,
  theme,
  onToggleTheme,
}) {
  return (
    <aside
      id="workspace-sidebar"
      className={`workspace-sidebar ${isOpen ? 'is-open' : ''}`}
      aria-label="Workspace navigation"
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      <button
        className="sidebar-toggle"
        aria-label={isOpen ? 'Collapse sidebar' : 'Expand sidebar'}
        aria-expanded={isOpen}
        aria-controls="workspace-sidebar-content"
        onClick={onCloseSidebar}
      >
        <WorkspaceIcon name="chevron-left" />
      </button>
      <div id="workspace-sidebar-content" className="workspace-sidebar-content" inert={!isOpen ? '' : undefined}>
        <WorkspaceHeader theme={theme} />
        <div className="sidebar-workspace">
          <span className="workspace-avatar" aria-hidden="true">W</span>
          <strong>Workspace</strong>
        </div>
        <nav className="workspace-nav" aria-label="Board views">
          <button
            className={view === 'all' ? 'is-active' : ''}
            aria-pressed={view === 'all'}
            onClick={() => onSetView('all')}
          >
            <WorkspaceIcon name="boards" /> Boards
          </button>
          <button
            className={view === 'starred' ? 'is-active' : ''}
            aria-pressed={view === 'starred'}
            onClick={() => onSetView('starred')}
          >
            <WorkspaceIcon name="star" /> Starred boards
          </button>
        </nav>
        <div className="sidebar-boards">
          <button onClick={onCreateBoard}><WorkspaceIcon name="plus" /> Create a board</button>
        </div>
        <div className="sidebar-appearance">
          <button type="button" className="workspace-theme-toggle" aria-label="Dark mode" aria-pressed={theme === 'dark'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={onToggleTheme}>
            {theme === 'dark' ? <Moon size={18} aria-hidden="true" /> : <Sun size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </aside>
  )
}

WorkspaceSidebar.propTypes = {
  view: PropTypes.string.isRequired,
  onSetView: PropTypes.func.isRequired,
  onCreateBoard: PropTypes.func.isRequired,
  isOpen: PropTypes.bool.isRequired,
  onCloseSidebar: PropTypes.func.isRequired,
  onPointerEnter: PropTypes.func.isRequired,
  onPointerLeave: PropTypes.func.isRequired,
  theme: PropTypes.oneOf(['light', 'dark']).isRequired,
  onToggleTheme: PropTypes.func.isRequired,
}

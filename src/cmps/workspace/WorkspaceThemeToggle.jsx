import PropTypes from 'prop-types'
import { Moon, Sun } from 'lucide-react'

export function WorkspaceThemeToggle({ theme, onToggleTheme }) {
    return (
        <button
            type="button"
            className="workspace-theme-toggle"
            aria-label="Dark mode"
            aria-pressed={theme === 'dark'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={onToggleTheme}
        >
            {theme === 'dark' ? <Moon size={18} aria-hidden="true" /> : <Sun size={18} aria-hidden="true" />}
        </button>
    )
}

WorkspaceThemeToggle.propTypes = {
    theme: PropTypes.oneOf(['light', 'dark']).isRequired,
    onToggleTheme: PropTypes.func.isRequired,
}

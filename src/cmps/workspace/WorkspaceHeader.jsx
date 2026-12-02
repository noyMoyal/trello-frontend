import { Link, useNavigate } from 'react-router-dom'
import PropTypes from 'prop-types'
import { useSelector } from 'react-redux'
import { AppLogo } from '../AppLogo'
import { WorkspaceThemeToggle } from './WorkspaceThemeToggle'

import { logout } from '../../store/actions/user.actions'
import { showErrorMsg, showSuccessMsg } from '../../services/event-bus.service'

export function WorkspaceHeader({ theme, onToggleTheme }) {
    const user = useSelector(storeState => storeState.userModule.user)
    const navigate = useNavigate()

    async function onLogout() {
        try {
            await logout()
            navigate('/')
            showSuccessMsg('Bye now')
        } catch (err) {
            showErrorMsg('Cannot logout')
        }
    }

    return (
        <header className="workspace-app-header">
            <nav aria-label="Account navigation">
                <Link to="/" className="logo">
                    <AppLogo isDark={theme === 'dark'} />
                </Link>
                {!user && <>
                    <span className="workspace-guest">Guest</span>
                    <Link to="/auth/login" className="login-link">Login</Link>
                </>}
                {user && (
                    <div className="user-info">
                        <Link to={`/user/${user._id}`}>
                            {user.imgUrl && <img src={user.imgUrl} alt="" />}
                            {user.fullname}
                        </Link>
                        <button onClick={onLogout}>Logout</button>
                    </div>
                )}
                {onToggleTheme && <WorkspaceThemeToggle theme={theme} onToggleTheme={onToggleTheme} />}
            </nav>
        </header>
    )
}

WorkspaceHeader.propTypes = {
    theme: PropTypes.oneOf(['light', 'dark']).isRequired,
    onToggleTheme: PropTypes.func,
}

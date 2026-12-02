import PropTypes from 'prop-types'
import { Link, NavLink } from 'react-router-dom'
import { useNavigate } from 'react-router'
import { useSelector } from 'react-redux'
import { showErrorMsg, showSuccessMsg } from '../services/event-bus.service'
import { logout } from '../store/actions/user.actions'
import { AppLogo } from './AppLogo'

export function AppHeader({ isHome = false }) {
	const user = useSelector(storeState => storeState.userModule.user)
	const navigate = useNavigate()

	async function onLogout() {
		try {
			await logout()
			navigate('/')
			showSuccessMsg(`Bye now`)
		} catch (err) {
			showErrorMsg('Cannot logout')
		}
	}

	return (
		<header className="app-header full">
			<nav aria-label="Main navigation">
				<NavLink to="/" className="logo">
					<AppLogo />
				</NavLink>
				<NavLink to="/board" className={isHome ? 'home-workspace-link' : undefined}>{isHome ? 'Workspace' : 'Boards'}</NavLink>
				{isHome && <a href="#features" className="home-features-link">How it works</a>}

				{!user && <NavLink to="/auth/login" className="login-link">Login</NavLink>}
				{user && (
					<div className="user-info">
						<Link to={`/user/${user._id}`}>
							{user.imgUrl && <img src={user.imgUrl} alt="" />}
							{user.fullname}
						</Link>
						{!isHome && <span className="score">{user.score?.toLocaleString()}</span>}
						<button onClick={onLogout}>logout</button>
					</div>
				)}
				{isHome && !user && <Link to="/auth/signup" className="home-signup-link">Get started</Link>}
			</nav>
		</header>
	)
}

AppHeader.propTypes = {
	isHome: PropTypes.bool,
}

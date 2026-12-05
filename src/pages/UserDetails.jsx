import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, LayoutGrid, UserRound } from 'lucide-react'

import { loadUser } from '../store/actions/user.actions'
import { store } from '../store/store'
import { SET_WATCHED_USER } from '../store/reducers/user.reducer'
import { getUserProfile } from '../services/user/user.util'
import { socketService, SOCKET_EVENT_USER_UPDATED, SOCKET_EMIT_USER_WATCH } from '../services/socket.service'

export function UserDetails() {
    const { id } = useParams()
    const watchedUser = useSelector(storeState => storeState.userModule.watchedUser)
    const loggedinUser = useSelector(storeState => storeState.userModule.user)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')
    const [retryCount, setRetryCount] = useState(0)
    const [failedImage, setFailedImage] = useState('')
    const user = watchedUser?._id === id ? watchedUser : null
    const isOwnProfile = loggedinUser?._id === id

    useEffect(() => {
        const controller = new AbortController()
        setIsLoading(true)
        setError('')
        loadUser(id, controller.signal)
            .catch(() => {
                if (!controller.signal.aborted) setError('This profile may no longer be available, or there may be a connection problem.')
            })
            .finally(() => {
                if (!controller.signal.aborted) setIsLoading(false)
            })

        function onUserUpdate(updatedUser) {
            if (controller.signal.aborted || updatedUser?._id !== id) return
            const currentUser = store.getState().userModule.watchedUser
            if (currentUser?._id !== id) return
            store.dispatch({ type: SET_WATCHED_USER, user: getUserProfile({ ...currentUser, ...updatedUser }) })
        }

        socketService.emit(SOCKET_EMIT_USER_WATCH, id)
        socketService.on(SOCKET_EVENT_USER_UPDATED, onUserUpdate)
        return () => {
            controller.abort()
            socketService.off(SOCKET_EVENT_USER_UPDATED, onUserUpdate)
        }
    }, [id, retryCount])

    const fullname = user?.fullname || 'Taskio member'
    const initials = fullname.trim().split(/\s+/).slice(0, 2).map(name => Array.from(name)[0]).join('').toUpperCase()

    return (
        <section className="user-details" aria-labelledby="profile-heading">
            <Link to="/board" className="profile-back"><ArrowLeft size={16} aria-hidden="true" /> Back to Workspace</Link>
            <header className="profile-heading">
                <span>YOUR SPACE IN TASKIO</span>
                <h1 id="profile-heading">{isOwnProfile ? 'Your profile' : 'Member profile'}</h1>
                <p>A familiar face behind the work.</p>
            </header>
            {isLoading ? (
                <div className="profile-state" role="status">
                    <UserRound size={28} aria-hidden="true" />
                    <p>Loading profile…</p>
                </div>
            ) : error || !user ? (
                <div className="profile-state" role="alert">
                    <UserRound size={28} aria-hidden="true" />
                    <h2>Profile unavailable</h2>
                    <p>{error || 'We couldn’t find this profile.'}</p>
                    <button className="profile-primary" onClick={() => setRetryCount(retryCount + 1)}>Try again</button>
                </div>
            ) : (
                <div className="profile-grid">
                    <article className="profile-card" aria-label="Profile summary">
                        <div className="profile-cover" aria-hidden="true" />
                        <div className="profile-summary">
                            <div className="profile-avatar">
                                {user.imgUrl && failedImage !== user.imgUrl ? (
                                    <img src={user.imgUrl} alt={`${fullname} profile`} onError={() => setFailedImage(user.imgUrl)} />
                                ) : <span aria-label={`${fullname} initials`}>{initials}</span>}
                            </div>
                            <h2>{fullname}</h2>
                            {user.username && <p className="profile-username">@{user.username}</p>}
                            <span className="profile-role"><UserRound size={14} aria-hidden="true" />{user.isAdmin ? 'Administrator' : 'Workspace member'}</span>
                        </div>
                        <div className="profile-card-footer">Part of the bigger picture.</div>
                    </article>
                    <div className="profile-panels">
                        <section className="profile-info" aria-labelledby="profile-info-heading">
                            <header>
                                <h2 id="profile-info-heading">Profile details</h2>
                                <p>The basics that help people recognize you.</p>
                            </header>
                            <dl>
                                <div><dt>Full name</dt><dd>{fullname}</dd></div>
                                <div><dt>Username</dt><dd>{user.username || 'Not set'}</dd></div>
                                <div><dt>Account type</dt><dd>{user.isAdmin ? 'Administrator' : 'Member'}</dd></div>
                            </dl>
                        </section>
                        <section className="profile-workspace" aria-labelledby="profile-workspace-heading">
                            <span className="profile-workspace-icon"><LayoutGrid size={22} aria-hidden="true" /></span>
                            <div>
                                <h2 id="profile-workspace-heading">Ready for your next idea?</h2>
                                <p>Your boards, collections, and favorites are waiting in your Workspace.</p>
                                <Link to="/board" className="profile-primary">Go to Workspace <ArrowRight size={16} aria-hidden="true" /></Link>
                            </div>
                        </section>
                    </div>
                </div>
            )}
        </section>
    )
}

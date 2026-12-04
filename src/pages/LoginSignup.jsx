import { useState, useRef } from 'react'
import { Outlet, useNavigate } from 'react-router'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react'

import { userService } from '../services/user'
import { login, signup } from '../store/actions/user.actions'
import { AppLogo } from '../cmps/AppLogo'
import { ImgUploader } from '../cmps/ImgUploader'
import { HomeWorkspacePreview } from '../cmps/home/HomeWorkspacePreview'

export function LoginSignup() {
    return (
        <div className="login-page">
            <header className="auth-header">
                <Link to="/" aria-label="Taskio home"><AppLogo /></Link>
                <Link to="/" className="auth-back"><ArrowLeft size={16} aria-hidden="true" /> Back to home</Link>
            </header>
            <div className="auth-content">
                <section className="auth-intro" aria-labelledby="auth-intro-heading">
                    <div className="auth-intro-copy">
                        <span className="auth-eyebrow">YOUR WORK, ALL TOGETHER</span>
                        <h2 id="auth-intro-heading">A clear space.<br />A fresh start.</h2>
                        <p>Your projects, plans, and next big ideas.<br />Right where you left them.</p>
                    </div>
                    <HomeWorkspacePreview feature="boards" />
                    <span className="auth-intro-note">A little more organized, together.</span>
                </section>
                <div className="auth-form-panel">
                    <Outlet />
                </div>
            </div>
        </div>
    )
}

export function Login() {
    const [credentials, setCredentials] = useState({ username: '', password: '' })
    const [isPasswordVisible, setIsPasswordVisible] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState('')
    const pendingLogin = useRef(false)
    const navigate = useNavigate()

    async function onLogin(ev) {
        ev.preventDefault()
        if (pendingLogin.current || !credentials.username.trim() || !credentials.password) return
        pendingLogin.current = true
        setIsSubmitting(true)
        setError('')
        try {
            await login({ username: credentials.username.trim(), password: credentials.password })
            navigate('/board')
        } catch (err) {
            setError('We couldn’t log you in. Check your username and password and try again.')
        } finally {
            pendingLogin.current = false
            setIsSubmitting(false)
        }
    }

    function handleChange(ev) {
        const { name, value } = ev.target
        setCredentials({ ...credentials, [name]: value })
        setError('')
    }

    return (
        <form className="login-form" onSubmit={onLogin} aria-labelledby="login-heading" aria-busy={isSubmitting}>
            <div className="auth-form-heading">
                <span className="auth-eyebrow">WELCOME BACK</span>
                <h1 id="login-heading">Log in to Taskio</h1>
                <p>Pick up where you left off.</p>
            </div>
            <label htmlFor="login-username">Username</label>
            <input
                id="login-username"
                name="username"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="Enter your username"
                value={credentials.username}
                onChange={handleChange}
                disabled={isSubmitting}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'login-error' : undefined}
                required
            />
            <label htmlFor="login-password">Password</label>
            <div className="auth-password">
                <input
                    id="login-password"
                    name="password"
                    type={isPasswordVisible ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={credentials.password}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? 'login-error' : undefined}
                    required
                />
                <button
                    type="button"
                    className="auth-password-toggle"
                    aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
                    aria-pressed={isPasswordVisible}
                    disabled={isSubmitting}
                    onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                >
                    {isPasswordVisible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
            </div>
            {error && <p className="auth-error" id="login-error" role="alert">{error}</p>}
            <button className="auth-submit" disabled={isSubmitting || !credentials.username.trim() || !credentials.password}>
                {isSubmitting ? 'Logging in…' : 'Log in'}
                {!isSubmitting && <ArrowRight size={18} aria-hidden="true" />}
            </button>
            <p className="auth-switch">New to Taskio? <Link to="/auth/signup">Create an account</Link></p>
            <div className="auth-guest">
                <span>Just looking around?</span>
                <Link to="/board">Explore the Workspace <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
        </form>
    )
}

export function Signup() {
    const [credentials, setCredentials] = useState(userService.getEmptyUser())
    const navigate = useNavigate()

    function clearState() {
        setCredentials({ username: '', password: '', fullname: '', imgUrl: '' })
    }

    function handleChange(ev) {
        const field = ev.target.name
        const value = ev.target.value
        setCredentials({ ...credentials, [field]: value })
    }
    
    async function onSignup(ev = null) {
        if (ev) ev.preventDefault()

        if (!credentials.username || !credentials.password || !credentials.fullname) return
        await signup(credentials)
        clearState()
        navigate('/')
    }

    function onUploaded(imgUrl) {
        setCredentials({ ...credentials, imgUrl })
    }

    return (
        <form className="signup-form" onSubmit={onSignup}>
            <div className="auth-form-heading">
                <h1>Create your account</h1>
                <p>A little more organized starts here.</p>
            </div>
            <label htmlFor="signup-fullname">Full name</label>
            <input
                id="signup-fullname"
                type="text"
                autoComplete="name"
                name="fullname"
                value={credentials.fullname}
                placeholder="Fullname"
                onChange={handleChange}
                required
            />
            <label htmlFor="signup-username">Username</label>
            <input
                id="signup-username"
                type="text"
                autoComplete="username"
                name="username"
                value={credentials.username}
                placeholder="Username"
                onChange={handleChange}
                required
            />
            <label htmlFor="signup-password">Password</label>
            <input
                id="signup-password"
                autoComplete="new-password"
                type="password"
                name="password"
                value={credentials.password}
                placeholder="Password"
                onChange={handleChange}
                required
            />
            <ImgUploader onUploaded={onUploaded} />
            <button className="auth-submit">Create account</button>
            <p className="auth-switch">Already have an account? <Link to="/auth/login">Log in</Link></p>
        </form>
    )
}

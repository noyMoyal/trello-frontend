import { useState, useRef } from 'react'
import { Outlet, useNavigate } from 'react-router'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react'

import { userService } from '../services/user'
import { getSignupErrors } from '../services/user/user.util'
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
    const [confirmPassword, setConfirmPassword] = useState('')
    const [isPasswordVisible, setIsPasswordVisible] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errors, setErrors] = useState({})
    const [error, setError] = useState('')
    const pendingSignup = useRef(false)
    const navigate = useNavigate()

    function getFormErrors(values = credentials, confirmation = confirmPassword) {
        const fields = getSignupErrors(values)
        if (!confirmation) fields.confirmPassword = 'Confirm your password.'
        else if (values.password !== confirmation) fields.confirmPassword = 'The passwords don’t match.'
        return fields
    }

    function handleChange(ev) {
        const { name, value } = ev.target
        if (name === 'confirmPassword') setConfirmPassword(value)
        else setCredentials({ ...credentials, [name]: value })
        setErrors(previous => ({ ...previous, [name]: '', ...(name === 'password' ? { confirmPassword: '' } : {}) }))
        setError('')
    }

    function onBlur(ev) {
        const { name } = ev.target
        const fields = getFormErrors()
        setErrors(previous => ({ ...previous, [name]: fields[name] }))
    }

    function showFieldErrors(fields) {
        setErrors(fields)
        const firstField = Object.keys(fields)[0]
        requestAnimationFrame(() => document.getElementById(`signup-${firstField}`)?.focus())
    }

    async function onSignup(ev) {
        ev.preventDefault()
        if (pendingSignup.current) return
        const fields = getFormErrors()
        setError('')
        if (Object.keys(fields).length) {
            showFieldErrors(fields)
            return
        }
        pendingSignup.current = true
        setIsSubmitting(true)
        setErrors({})
        try {
            await signup(credentials)
            navigate('/board')
        } catch (err) {
            if (err.code === 'USERNAME_TAKEN') {
                showFieldErrors({ username: 'This username is already taken. Choose another one.' })
            } else if (err.fields) {
                showFieldErrors(err.fields)
            } else {
                setError('We couldn’t create your account. Please try again.')
            }
        } finally {
            pendingSignup.current = false
            setIsSubmitting(false)
        }
    }

    function onUploaded(imgUrl) {
        setCredentials(previous => ({ ...previous, imgUrl }))
    }

    return (
        <form className="signup-form" onSubmit={onSignup} aria-labelledby="signup-heading" aria-busy={isSubmitting} noValidate>
            <div className="auth-form-heading">
                <span className="auth-eyebrow">LET’S GET STARTED</span>
                <h1 id="signup-heading">Create your account</h1>
                <p>A little more organized starts here.</p>
            </div>
            <fieldset className="auth-fields" disabled={isSubmitting}>
                <legend className="auth-sr-only">Account details</legend>
                <div className="auth-field">
                    <label htmlFor="signup-fullname">Full name</label>
                    <input
                        id="signup-fullname"
                        type="text"
                        autoComplete="name"
                        name="fullname"
                        value={credentials.fullname}
                        placeholder="Enter your full name"
                        maxLength={80}
                        onChange={handleChange}
                        onBlur={onBlur}
                        aria-invalid={errors.fullname ? true : undefined}
                        aria-describedby={errors.fullname ? 'signup-fullname-error' : undefined}
                        required
                    />
                    {errors.fullname && <p className="auth-field-error" id="signup-fullname-error">{errors.fullname}</p>}
                </div>
                <div className="auth-field">
                    <label htmlFor="signup-username">Username</label>
                    <input
                        id="signup-username"
                        type="text"
                        autoComplete="username"
                        autoCapitalize="none"
                        spellCheck={false}
                        name="username"
                        value={credentials.username}
                        placeholder="Choose a username"
                        maxLength={30}
                        onChange={handleChange}
                        onBlur={onBlur}
                        aria-invalid={errors.username ? true : undefined}
                        aria-describedby={errors.username ? 'signup-username-hint signup-username-error' : 'signup-username-hint'}
                        required
                    />
                    <p className="auth-field-hint" id="signup-username-hint">3-30 letters, numbers, dots, hyphens, or underscores.</p>
                    {errors.username && <p className="auth-field-error" id="signup-username-error">{errors.username}</p>}
                </div>
                <div className="auth-field">
                    <label htmlFor="signup-password">Password</label>
                    <div className="auth-password">
                        <input
                            id="signup-password"
                            autoComplete="new-password"
                            type={isPasswordVisible ? 'text' : 'password'}
                            name="password"
                            value={credentials.password}
                            placeholder="Create a password"
                            maxLength={128}
                            onChange={handleChange}
                            onBlur={onBlur}
                            aria-invalid={errors.password ? true : undefined}
                            aria-describedby={errors.password ? 'signup-password-hint signup-password-error' : 'signup-password-hint'}
                            required
                        />
                        <button
                            type="button"
                            className="auth-password-toggle"
                            aria-label={isPasswordVisible ? 'Hide passwords' : 'Show passwords'}
                            aria-pressed={isPasswordVisible}
                            onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                        >
                            {isPasswordVisible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                        </button>
                    </div>
                    <p className="auth-field-hint" id="signup-password-hint">Use at least 8 characters.</p>
                    {errors.password && <p className="auth-field-error" id="signup-password-error">{errors.password}</p>}
                </div>
                <div className="auth-field">
                    <label htmlFor="signup-confirmPassword">Confirm password</label>
                    <input
                        id="signup-confirmPassword"
                        type={isPasswordVisible ? 'text' : 'password'}
                        autoComplete="new-password"
                        name="confirmPassword"
                        value={confirmPassword}
                        placeholder="Enter your password again"
                        maxLength={128}
                        onChange={handleChange}
                        onBlur={onBlur}
                        aria-invalid={errors.confirmPassword ? true : undefined}
                        aria-describedby={errors.confirmPassword ? 'signup-confirmPassword-error' : undefined}
                        required
                    />
                    {errors.confirmPassword && <p className="auth-field-error" id="signup-confirmPassword-error">{errors.confirmPassword}</p>}
                </div>
                <div className="auth-avatar">
                    <span>Profile picture <span className="auth-optional">(optional)</span></span>
                    <ImgUploader onUploaded={onUploaded} />
                </div>
            </fieldset>
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="auth-submit" disabled={isSubmitting}>
                {isSubmitting ? 'Creating account…' : 'Create account'}
                {!isSubmitting && <ArrowRight size={18} aria-hidden="true" />}
            </button>
            <p className="auth-switch">Already have an account? <Link to="/auth/login">Log in</Link></p>
        </form>
    )
}

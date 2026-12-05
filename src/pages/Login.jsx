import { useState, useRef } from 'react'
import { useNavigate } from 'react-router'
import { Link } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'

import { login } from '../store/actions/user.actions'
import { AuthForm } from '../cmps/auth/AuthForm'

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
        <AuthForm
            className="login-form"
            onSubmit={onLogin}
            aria-labelledby="login-heading"
            aria-busy={isSubmitting}
            eyebrow="WELCOME BACK"
            title="Log in to Taskio"
            description="Pick up where you left off."
        >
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
        </AuthForm>
    )
}

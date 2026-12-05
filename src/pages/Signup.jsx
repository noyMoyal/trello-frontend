import { useState, useRef } from 'react'
import { useNavigate } from 'react-router'
import { Link } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'

import { userService } from '../services/user'
import { getSignupErrors } from '../services/user/user.util'
import { ImgUploader } from '../cmps/ImgUploader'
import { signup } from '../store/actions/user.actions'
import { AuthForm } from '../cmps/auth/AuthForm'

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
        <AuthForm
            className="signup-form"
            onSubmit={onSignup}
            aria-labelledby="signup-heading"
            aria-busy={isSubmitting}
            noValidate
            eyebrow="LET’S GET STARTED"
            title="Create your account"
            description="A little more organized starts here."
        >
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
        </AuthForm>
    )
}

import PropTypes from 'prop-types'

export function AuthForm({ className, eyebrow, title, description, children, ...props }) {
    return (
        <form className={`auth-form ${className}`} {...props}>
            <div className="auth-form-heading">
                <span className="auth-eyebrow">{eyebrow}</span>
                <h1 id={props['aria-labelledby']}>{title}</h1>
                <p>{description}</p>
            </div>
            {children}
        </form>
    )
}

AuthForm.propTypes = {
    className: PropTypes.string.isRequired,
    eyebrow: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    children: PropTypes.node.isRequired,
    'aria-labelledby': PropTypes.string.isRequired,
}

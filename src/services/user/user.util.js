export function getSignupErrors(credentials) {
    const errors = {}
    const fullname = typeof credentials.fullname === 'string' ? credentials.fullname.trim() : ''
    const username = typeof credentials.username === 'string' ? credentials.username.trim() : ''
    const password = typeof credentials.password === 'string' ? credentials.password : ''

    if (fullname.length < 2 || fullname.length > 80) {
        errors.fullname = 'Enter a full name between 2 and 80 characters.'
    }
    if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(username)) {
        errors.username = 'Use 3-30 letters, numbers, dots, hyphens, or underscores.'
    }
    if (!password.trim() || password.length < 8 || password.length > 128) {
        errors.password = 'Use a password between 8 and 128 characters.'
    }
    return errors
}

export function prepareSignupCredentials(credentials) {
    const fields = getSignupErrors(credentials)
    if (Object.keys(fields).length) {
        const error = new Error('Invalid signup details')
        error.fields = fields
        throw error
    }
    return {
        fullname: credentials.fullname.trim(),
        username: credentials.username.trim(),
        password: credentials.password,
        imgUrl: credentials.imgUrl || '',
    }
}

export function getUserProfile(user) {
    if (!user) return null
    const { _id, fullname, username, imgUrl, isAdmin } = user
    return { _id, fullname, username, imgUrl, isAdmin: !!isAdmin }
}

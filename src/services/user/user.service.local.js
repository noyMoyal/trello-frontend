import { storageService } from '../async-storage.service'
import { prepareSignupCredentials } from './user.util'

const STORAGE_KEY_LOGGEDIN_USER = 'loggedinUser'

export const userService = {
    login,
    logout,
    signup,
    getUsers,
    getById,
    remove,
    update,
    getLoggedinUser,
    saveLoggedinUser,
}

async function getUsers() {
    const users = await storageService.query('user')
    return users.map(user => {
        delete user.password
        return user
    })
}

async function getById(userId) {
    return await storageService.get('user', userId)
}

function remove(userId) {
    return storageService.remove('user', userId)
}

async function update({ _id, score }) {
    const user = await storageService.get('user', _id)
    user.score = score
    await storageService.put('user', user)

	// When admin updates other user's details, do not update loggedinUser
    const loggedinUser = getLoggedinUser()
    if (loggedinUser._id === user._id) saveLoggedinUser(user)

    return user
}

async function login(userCred) {
    const users = await storageService.query('user')
    const user = users.find(user =>
        user.username.toLowerCase() === userCred.username?.trim().toLowerCase() && user.password === userCred.password,
    )

    if (!userCred.username || !userCred.password || !user) throw new Error('Invalid credentials')
    return saveLoggedinUser(user)
}

async function signup(userCred) {
    const credentials = prepareSignupCredentials(userCred)
    const users = await storageService.query('user')
    if (users.some(user => user.username.toLowerCase() === credentials.username.toLowerCase())) {
        const error = new Error('Username is already taken')
        error.code = 'USERNAME_TAKEN'
        throw error
    }
    if (!credentials.imgUrl) credentials.imgUrl = 'https://cdn.pixabay.com/photo/2020/07/01/12/58/icon-5359553_1280.png'
    credentials.score = 10000

    const user = await storageService.post('user', credentials)
    return saveLoggedinUser(user)
}

async function logout() {
    sessionStorage.removeItem(STORAGE_KEY_LOGGEDIN_USER)
}

function getLoggedinUser() {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY_LOGGEDIN_USER))
}

function saveLoggedinUser(user) {
	user = { 
        _id: user._id, 
        fullname: user.fullname, 
        imgUrl: user.imgUrl, 
        score: user.score, 
        isAdmin: user.isAdmin 
    }
	sessionStorage.setItem(STORAGE_KEY_LOGGEDIN_USER, JSON.stringify(user))
	return user
}

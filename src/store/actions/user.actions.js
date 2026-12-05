import { userService } from '../../services/user'
import { getUserProfile } from '../../services/user/user.util'
import { socketService } from '../../services/socket.service'
import { store } from '../store'

import { LOADING_DONE, LOADING_START } from '../reducers/system.reducer'
import { REMOVE_USER, SET_USER, SET_USERS, SET_WATCHED_USER } from '../reducers/user.reducer'

export async function loadUsers() {
    try {
        store.dispatch({ type: LOADING_START })
        const users = await userService.getUsers()
        store.dispatch({ type: SET_USERS, users })
    } catch (err) {
        console.log('UserActions: err in loadUsers', err)
    } finally {
        store.dispatch({ type: LOADING_DONE })
    }
}

export async function removeUser(userId) {
    try {
        await userService.remove(userId)
        store.dispatch({ type: REMOVE_USER, userId })
    } catch (err) {
        console.log('UserActions: err in removeUser', err)
    }
}

export async function login(credentials) {
    try {
        const user = await userService.login(credentials)
        if (!user) throw new Error('Invalid credentials')
        store.dispatch({
            type: SET_USER,
            user
        })
        socketService.login(user._id)
        return user
    } catch (err) {
        console.log('Cannot login', err.message)
        throw err
    }
}

export async function signup(credentials) {
    try {
        const user = await userService.signup(credentials)
        if (!user) throw new Error('Cannot create account')
        store.dispatch({
            type: SET_USER,
            user
        })
        socketService.login(user._id)
        return user
    } catch (err) {
        console.log('Cannot signup', err.message)
        throw err
    }
}

export async function logout() {
    try {
        await userService.logout()
        store.dispatch({
            type: SET_USER,
            user: null
        })
        socketService.logout()
    } catch (err) {
        console.log('Cannot logout', err)
        throw err
    }
}

export async function loadUser(userId, signal) {
    store.dispatch({ type: SET_WATCHED_USER, user: null })
    try {
        const user = await userService.getById(userId)
        if (signal?.aborted) return
        if (!user || user._id !== userId) throw new Error('User not found')
        const profile = getUserProfile(user)
        store.dispatch({ type: SET_WATCHED_USER, user: profile })
        return profile
    } catch (err) {
        if (signal?.aborted) return
        console.log('Cannot load user', err.message)
        throw err
    }
}

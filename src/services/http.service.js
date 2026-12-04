import Axios from 'axios'

const BASE_URL = import.meta.env.PROD
    ? '/api/'
    : '//localhost:3030/api/'


const axios = Axios.create({ withCredentials: true })

export const httpService = {
    get(endpoint, data) {
        return ajax(endpoint, 'GET', data)
    },
    post(endpoint, data) {
        return ajax(endpoint, 'POST', data)
    },
    put(endpoint, data) {
        return ajax(endpoint, 'PUT', data)
    },
    delete(endpoint, data) {
        return ajax(endpoint, 'DELETE', data)
    }
}

async function ajax(endpoint, method = 'GET', data = null) {
    const url = `${BASE_URL}${endpoint}`
    const params = (method === 'GET') ? data : null
    
    const options = { url, method, data, params }

    try {
        const res = await axios(options)
        return res.data
    } catch (err) {
        console.log(`Had Issues ${method}ing to the backend, endpoint: ${endpoint}`)
        console.log('Request failed', err.response?.status || err.message)
        const isAuthRequest = endpoint === 'auth/login' || endpoint === 'auth/signup'
        if (err.response && err.response.status === 401 && !isAuthRequest) {
            sessionStorage.clear()
            window.location.assign('/')
        }
        throw err
    }
}
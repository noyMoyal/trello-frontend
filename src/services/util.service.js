export function makeId(length = 6) {
    var txt = ''
    var possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

    for (var i = 0; i < length; i++) {
        txt += possible.charAt(Math.floor(Math.random() * possible.length))
    }

    return txt
}

export function makeLorem(size = 100) {
    var words = ['The sky', 'above', 'the port', 'was', 'the color of television', 'tuned', 'to', 'a dead channel', '.', 'All', 'this happened', 'more or less', '.', 'I', 'had', 'the story', 'bit by bit', 'from various people', 'and', 'as generally', 'happens', 'in such cases', 'each time', 'it', 'was', 'a different story', '.', 'It', 'was', 'a pleasure', 'to', 'burn']
    var txt = ''
    while (size > 0) {
        size--
        txt += words[Math.floor(Math.random() * words.length)] + ' '
    }
    return txt
}

export function getRandomIntInclusive(min, max) {
    min = Math.ceil(min)
    max = Math.floor(max)
    return Math.floor(Math.random() * (max - min + 1)) + min //The maximum is inclusive and the minimum is inclusive 
}


export function randomPastTime() {
    const HOUR = 1000 * 60 * 60
    const DAY = 1000 * 60 * 60 * 24
    const WEEK = 1000 * 60 * 60 * 24 * 7

    const pastTime = getRandomIntInclusive(HOUR, WEEK)
    return Date.now() - pastTime
}

export function debounce(func, timeout = 300) {
    let timer
    return (...args) => {
        clearTimeout(timer)
        timer = setTimeout(() => { func.apply(this, args) }, timeout)
    }
}

export function saveToStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value))
}

export function loadFromStorage(key) {
    const data = localStorage.getItem(key)
    return (data) ? JSON.parse(data) : undefined
}

export function getInitials(fullname) {
    return fullname
        .split(' ')
        .map((word) => word[0])
        .join('')
        .toUpperCase()
}

export function getMemberColor(memberId) {
    const colors = ['#de350b', '#00875a', '#172b4d', '#0052cc', '#5243aa', '#00a3bf']
    let sum = 0
    for (let i = 0; i < memberId.length; i++) {
        sum += memberId.charCodeAt(i)
    }
    return colors[sum % colors.length]
}

export function getTextColor(bgColor) {
    const red = parseInt(bgColor.slice(1, 3), 16)
    const green = parseInt(bgColor.slice(3, 5), 16)
    const blue = parseInt(bgColor.slice(5, 7), 16)
    const brightness = (red * 299 + green * 587 + blue * 114) / 1000
    return brightness > 128 ? '#172b4d' : '#fff'
}

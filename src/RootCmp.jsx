import { useState } from 'react'
import { Routes, Route, useLocation } from 'react-router'

import { HomePage } from './pages/HomePage'
import { BoardIndex } from './pages/BoardIndex.jsx'

import { BoardDetails } from './pages/BoardDetails'
import { TaskDetails } from './pages/TaskDetails'
import { UserDetails } from './pages/UserDetails'

import { AppHeader } from './cmps/AppHeader'
import { AppFooter } from './cmps/AppFooter'
import { WorkspaceHeader } from './cmps/workspace/WorkspaceHeader'
import { UserMsg } from './cmps/UserMsg.jsx'
import { LoginSignup } from './pages/LoginSignup.jsx'
import { Login } from './pages/Login.jsx'
import { Signup } from './pages/Signup.jsx'

export function RootCmp() {
    const { pathname } = useLocation()
    const isHome = pathname === '/'
    const isProfile = pathname.startsWith('/user/')
    const isAuth = pathname === '/auth' || pathname.startsWith('/auth/')
    const isWorkspace = pathname.replace(/\/$/, '') === '/board'
    const isBoardPage = pathname.startsWith('/board/')
    const [theme, setTheme] = useState(() => {
        try {
            return localStorage.getItem('taskio-theme') === 'dark' ? 'dark' : 'light'
        } catch {
            return 'light'
        }
    })

    function onToggleTheme() {
        const nextTheme = theme === 'light' ? 'dark' : 'light'
        setTheme(nextTheme)
        try {
            localStorage.setItem('taskio-theme', nextTheme)
        } catch (err) {
            console.log('Cannot save theme preference', err)
        }
    }

    let layoutClass = ''
    if (isHome) layoutClass = 'home-layout'
    else if (isProfile) layoutClass = 'home-layout profile-layout'
    else if (isAuth) layoutClass = 'auth-layout'
    else if (isWorkspace || isBoardPage) layoutClass = 'workspace-layout'

    return (
        <div
            className={`main-container ${layoutClass}`}
            data-theme={isWorkspace || isBoardPage ? theme : undefined}
        >
            {isBoardPage && <WorkspaceHeader theme={theme} onToggleTheme={onToggleTheme} />}
            {!isAuth && !isWorkspace && !isBoardPage && <AppHeader isHome={isHome} isProfile={isProfile} />}
            <UserMsg />

            <main>
                <Routes>
                    <Route path="" element={<HomePage />} />
                    <Route path="board" element={<BoardIndex theme={theme} onToggleTheme={onToggleTheme} />} />
                    <Route path="board/:boardId" element={<BoardDetails />}>
                        <Route path="group/:groupId/task/:taskId" element={<TaskDetails />} />
                    </Route>
                    <Route path="user/:id" element={<UserDetails />} />
                    <Route path="auth" element={<LoginSignup />}>
                        <Route path="login" element={<Login />} />
                        <Route path="signup" element={<Signup />} />
                    </Route>
                </Routes>
            </main>
            {!isHome && !isAuth && !isProfile && !isWorkspace && !isBoardPage && <AppFooter />}
        </div>
    )
}

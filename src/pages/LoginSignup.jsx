import { Outlet } from 'react-router'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

import { AppLogo } from '../cmps/AppLogo'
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

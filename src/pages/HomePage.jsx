import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Folder, LayoutGrid, Star } from 'lucide-react'
import { AppLogo } from '../cmps/AppLogo'
import { HomeBoardPreview } from '../cmps/home/HomeBoardPreview'
import { HomeWorkspacePreview } from '../cmps/home/HomeWorkspacePreview'

const features = [
    {
        id: 'boards',
        title: 'See the whole picture',
        text: 'Give every project a home. Bring your tasks together in boards, lists, and cards that make the next step clear.',
        icon: LayoutGrid,
    },
    {
        id: 'collections',
        title: 'Keep related work together',
        text: 'Group your boards into collections. Find the right project without looking through everything else.',
        icon: Folder,
    },
    {
        id: 'starred',
        title: 'Keep your favorites close',
        text: 'Star the boards you come back to most. Less searching, more time for the work in front of you.',
        icon: Star,
    },
]

export function HomePage() {
    const [feature, setFeature] = useState('boards')
    const scrollFrame = useRef(null)
    const navigate = useNavigate()

    useEffect(() => {
        function onCancelScroll(ev) {
            if (ev.type === 'keydown' && !['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Escape', 'Tab'].includes(ev.key)) return
            cancelAnimationFrame(scrollFrame.current)
            scrollFrame.current = null
        }

        window.addEventListener('wheel', onCancelScroll, { passive: true })
        window.addEventListener('touchstart', onCancelScroll, { passive: true })
        window.addEventListener('pointerdown', onCancelScroll)
        window.addEventListener('keydown', onCancelScroll)
        window.addEventListener('resize', onCancelScroll)
        return () => {
            cancelAnimationFrame(scrollFrame.current)
            window.removeEventListener('wheel', onCancelScroll)
            window.removeEventListener('touchstart', onCancelScroll)
            window.removeEventListener('pointerdown', onCancelScroll)
            window.removeEventListener('keydown', onCancelScroll)
            window.removeEventListener('resize', onCancelScroll)
        }
    }, [])

    function onScrollToSection(ev) {
        if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return
        const hash = ev.currentTarget.hash
        const section = document.getElementById(hash.slice(1))
        if (!section) return
        ev.preventDefault()
        cancelAnimationFrame(scrollFrame.current)
        const startTop = window.scrollY
        const marginTop = parseFloat(getComputedStyle(section).scrollMarginTop) || 0
        const maxTop = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
        const targetTop = Math.max(0, Math.min(maxTop, startTop + section.getBoundingClientRect().top - marginTop))
        const distance = targetTop - startTop
        navigate(hash, { replace: window.location.hash === hash })

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(distance) < 1) {
            window.scrollTo(0, targetTop)
            section.querySelector('h1, h2').focus({ preventScroll: true })
            scrollFrame.current = null
            return
        }

        const startTime = performance.now()
        function scrollToSection(time) {
            const progress = Math.min((time - startTime) / 1000, 1)
            const easedProgress = (1 - Math.cos(Math.PI * progress)) / 2
            window.scrollTo(0, startTop + distance * easedProgress)
            if (progress < 1) {
                scrollFrame.current = requestAnimationFrame(scrollToSection)
            } else {
                scrollFrame.current = null
                section.querySelector('h1, h2').focus({ preventScroll: true })
            }
        }
        scrollFrame.current = requestAnimationFrame(scrollToSection)
    }

    return (
        <div className="home" id="top">
            <section className="home-hero" aria-labelledby="home-heading">
                <div className="home-container home-hero-content">
                    <div className="home-hero-copy">
                        <span className="home-eyebrow">A little structure. A lot of possibility.</span>
                        <h1 id="home-heading" tabIndex={-1}>Make room for<br />work that matters.</h1>
                        <p>From a passing idea to a project you’re proud of. Bring your plans, tasks, and team together in one clear Workspace.</p>
                        <div className="home-hero-actions">
                            <Link to="/board" className="home-primary">Open your Workspace <ArrowRight size={18} aria-hidden="true" /></Link>
                            <a href="#features" className="home-text-link" onClick={onScrollToSection}>See how it works <span aria-hidden="true">↓</span></a>
                        </div>
                        <span className="home-hero-note">Start with a board. Make it your own.</span>
                    </div>
                    <HomeBoardPreview />
                </div>
            </section>
            <section className="home-features home-container" id="features" aria-labelledby="home-features-heading">
                <div className="home-section-heading">
                    <span className="home-eyebrow">YOUR WORK, WITH A LITTLE MORE CLARITY</span>
                    <h2 id="home-features-heading" tabIndex={-1}>A place for every project.<br />A clear next step for you.</h2>
                    <p>Simple tools to turn a busy day into a plan you can follow.</p>
                </div>
                <div className="home-features-content">
                    <div className="home-feature-options" aria-label="Explore Workspace features">
                        {features.map(({ id, title, text, icon: Icon }) => (
                            <button
                                key={id}
                                className={`home-feature-option ${feature === id ? 'is-active' : ''}`}
                                aria-pressed={feature === id}
                                aria-controls="home-feature-preview"
                                onClick={() => setFeature(id)}
                            >
                                <Icon size={21} aria-hidden="true" />
                                <span><strong>{title}</strong><span>{text}</span></span>
                            </button>
                        ))}
                    </div>
                    <div className="home-feature-preview" id="home-feature-preview">
                        <HomeWorkspacePreview feature={feature} />
                    </div>
                </div>
            </section>
            <section className="home-start" aria-labelledby="home-start-heading">
                <div className="home-container">
                    <span className="home-eyebrow">LET’S GET SOMETHING GOING</span>
                    <h2 id="home-start-heading">Your next project starts here.</h2>
                    <p>A fresh board. A few ideas. A little momentum.</p>
                    <Link to="/board" className="home-primary">Let’s make a plan <ArrowRight size={18} aria-hidden="true" /></Link>
                </div>
            </section>
            <footer className="home-footer home-container">
                <Link to="/" aria-label="Taskio home"><AppLogo /></Link>
                <span>A little more organized, together.</span>
                <nav aria-label="Footer navigation">
                    <Link to="/board">Workspace</Link>
                    <Link to="/auth/login">Log in</Link>
                    <a href="#top" onClick={onScrollToSection}>Back to top ↑</a>
                </nav>
            </footer>
        </div>
    )
}

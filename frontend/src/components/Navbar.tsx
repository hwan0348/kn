import './Navbar.css'
import logo from '../assets/logo.png'

interface NavbarProps {
    variant?: 'main' | 'back'
    title?: string
    onBack?: () => void
    onHome?: () => void
    onProblem?: () => void
    onSolution?: () => void
    onBentoBox?: () => void
    onCreateHero?: () => void
}

export default function Navbar({
    variant = 'main',
    title,
    onBack,
    onHome,
    onProblem,
    onSolution,
    onBentoBox,
    onCreateHero
}: NavbarProps) {
    if (variant === 'back') {
        return (
            <nav className="navbar">
                <button className="back-btn" onClick={onBack}>
                    ← Back
                </button>
                <span className="navbar-page-title">{title}</span>
                <div style={{ width: 80 }} />
            </nav>
        )
    }

    return (
        <nav className="navbar">
            <div className="navbar-logo" onClick={onHome} style={{ cursor: onHome ? 'pointer' : 'default' }}>
                <img src={logo} alt="Healthy Kids" className="navbar-logo-img" />
            </div>
            <div className="navbar-nav">
                {onProblem && <button className="nav-link" onClick={onProblem}>The Problem</button>}
                {onSolution && <button className="nav-link" onClick={onSolution}>The Solution</button>}
                {onBentoBox && <button className="nav-link" onClick={onBentoBox}>Bento Box</button>}
                {onCreateHero && <button className="btn-primary" onClick={onCreateHero}>Create Hero</button>}
            </div>
        </nav>
    )
}

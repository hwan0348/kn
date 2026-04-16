import { useState } from 'react'
import type { Page, HeroData } from '../App'
import '../styles/hero-profile.css'

interface Props {
    navigate: (page: Page) => void
    hero: HeroData | null
    xp: number
}

type HeroType = 'Veggie Viking' | 'Fruit Fighter' | 'Protein Paladin' | 'Grain Guardian'

interface Stage {
    stage: number
    name: string
    xpRequired: number
    image: string[]  // CSS class suffixes for the sprite/illustration
    description: string
    title: string
}

const HERO_STAGES: Record<HeroType, Stage[]> = {
    'Veggie Viking': [
        {
            stage: 1,
            name: 'Broccoli Sprout',
            xpRequired: 0,
            image: ['veggie', 's1'],
            description: 'A tiny broccoli with a big heart. Just beginning the healthy journey!',
            title: 'Sprout',
        },
        {
            stage: 2,
            name: 'Veggie Fairy',
            xpRequired: 1000,
            image: ['veggie', 's2'],
            description: 'Blossomed into a graceful veggie guardian with magical leaf powers.',
            title: 'Guardian',
        },
        {
            stage: 3,
            name: 'Broccoli Queen',
            xpRequired: 2000,
            image: ['veggie', 's3'],
            description: 'The ultimate veggie ruler! A magnificent queen of all healthy greens.',
            title: 'Queen',
        },
    ],
    'Fruit Fighter': [
        {
            stage: 1,
            name: 'Apple Seedling',
            xpRequired: 0,
            image: ['fruit', 's1'],
            description: 'A cheerful little apple full of vitamins and endless energy!',
            title: 'Seedling',
        },
        {
            stage: 2,
            name: 'Fruit Warrior',
            xpRequired: 1000,
            image: ['fruit', 's2'],
            description: 'Armed with a wooden staff, this fruit warrior defends healthy habits.',
            title: 'Warrior',
        },
        {
            stage: 3,
            name: 'Apple Tree Ancient',
            xpRequired: 2000,
            image: ['fruit', 's3'],
            description: 'A towering ancient tree spirit, keeper of all fruit wisdom.',
            title: 'Ancient',
        },
    ],
    'Grain Guardian': [
        {
            stage: 1,
            name: 'Acorn Scout',
            xpRequired: 0,
            image: ['grain', 's1'],
            description: 'Small but mighty! This little acorn stores energy for big adventures.',
            title: 'Scout',
        },
        {
            stage: 2,
            name: 'Grain Knight',
            xpRequired: 1000,
            image: ['grain', 's2'],
            description: 'Donning bronze armour, the Grain Knight guards the harvest fields.',
            title: 'Knight',
        },
        {
            stage: 3,
            name: 'Harvest Titan',
            xpRequired: 2000,
            image: ['grain', 's3'],
            description: 'A legendary titan forged from the power of a thousand harvests!',
            title: 'Titan',
        },
    ],
    'Protein Paladin': [
        {
            stage: 1,
            name: 'Protein Pod',
            xpRequired: 0,
            image: ['protein', 's1'],
            description: 'A curious little pod packed with muscle-building potential.',
            title: 'Pod',
        },
        {
            stage: 2,
            name: 'Mech Scout',
            xpRequired: 1000,
            image: ['protein', 's2'],
            description: 'Encased in sleek armour, the Mech Scout is ready for battle.',
            title: 'Scout',
        },
        {
            stage: 3,
            name: 'Protein Titan',
            xpRequired: 2000,
            image: ['protein', 's3'],
            description: 'The ultimate bio-mechanical warrior, fuelled purely by protein power!',
            title: 'Titan',
        },
    ],
}

const HERO_COLORS: Record<HeroType, { primary: string; secondary: string; glow: string; bg: string }> = {
    'Veggie Viking': {
        primary: '#16a34a',
        secondary: '#86efac',
        glow: 'rgba(22,163,74,0.35)',
        bg: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
    },
    'Fruit Fighter': {
        primary: '#dc2626',
        secondary: '#fca5a5',
        glow: 'rgba(220,38,38,0.35)',
        bg: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%)',
    },
    'Grain Guardian': {
        primary: '#b45309',
        secondary: '#fcd34d',
        glow: 'rgba(180,83,9,0.35)',
        bg: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
    },
    'Protein Paladin': {
        primary: '#166534',
        secondary: '#4ade80',
        glow: 'rgba(22,101,52,0.4)',
        bg: 'linear-gradient(135deg, #f0fdf4 0%, #d1fae5 100%)',
    },
}

// Emoji representations for each hero stage
const STAGE_EMOJIS: Record<HeroType, string[]> = {
    'Veggie Viking': ['🌱', '🧚', '👑'],
    'Fruit Fighter': ['🍎', '⚔️', '🌳'],
    'Grain Guardian': ['🌰', '🛡️', '⚡'],
    'Protein Paladin': ['🫛', '🤖', '💪'],
}

const XP_TO_NEXT = 1000

export default function HeroProfilePage({ navigate, hero, xp }: Props) {
    const heroType = (hero?.type ?? 'Veggie Viking') as HeroType
    const stages = HERO_STAGES[heroType]
    const colors = HERO_COLORS[heroType]

    // Determine current stage
    const currentStageIndex = xp >= 2000 ? 2 : xp >= 1000 ? 1 : 0
    const currentStage = stages[currentStageIndex]

    // XP within current stage
    const stageXp = xp - currentStage.xpRequired
    const nextStageXp = currentStageIndex < 2 ? XP_TO_NEXT : XP_TO_NEXT
    const progressPct = currentStageIndex >= 2 ? 100 : Math.min(100, (stageXp / nextStageXp) * 100)

    const [viewingStage, setViewingStage] = useState(currentStageIndex)
    const displayStage = stages[viewingStage]
    const isUnlocked = viewingStage <= currentStageIndex
    const emojis = STAGE_EMOJIS[heroType]

    return (
        <div className="profile-page" style={{ '--hero-primary': colors.primary, '--hero-secondary': colors.secondary, '--hero-glow': colors.glow } as React.CSSProperties}>
            {/* Background */}
            <div className="profile-bg" style={{ background: colors.bg }} />

            {/* Navbar */}
            <nav className="navbar">
                <div className="navbar-logo" onClick={() => navigate('home')} style={{ cursor: 'pointer' }}>
                    🧒 Healthy Kids
                </div>
                <div className="navbar-nav">
                    <button className="nav-link" onClick={() => navigate('home')}>Home</button>
                    <button className="btn-primary" onClick={() => navigate('bento')}>Bento Box</button>
                </div>
            </nav>

            <div className="profile-container">

                {/* Header */}
                <div className="profile-header">
                    <div className="profile-title-area">
                        <div className="profile-label">YOUR HERO</div>
                        <h1 className="profile-hero-name" style={{ color: colors.primary }}>
                            {hero?.type ?? 'Veggie Viking'}
                        </h1>
                        <p className="profile-superpower">{hero?.superpower ?? ''}</p>
                    </div>

                    {/* XP Badge */}
                    <div className="xp-badge" style={{ background: colors.primary }}>
                        <div className="xp-badge-value">{xp.toLocaleString()}</div>
                        <div className="xp-badge-label">TOTAL XP</div>
                    </div>
                </div>

                {/* Main Card */}
                <div className="profile-main-card">

                    {/* Stage Tabs */}
                    <div className="stage-tabs">
                        {stages.map((s, i) => {
                            const unlocked = i <= currentStageIndex
                            return (
                                <button
                                    key={i}
                                    className={`stage-tab ${viewingStage === i ? 'active' : ''} ${!unlocked ? 'locked' : ''}`}
                                    style={viewingStage === i ? { borderColor: colors.primary, color: colors.primary } : {}}
                                    onClick={() => setViewingStage(i)}
                                >
                                    <span className="stage-tab-num">Stage {i + 1}</span>
                                    <span className="stage-tab-name">{s.title}</span>
                                    {!unlocked && <span className="stage-lock">🔒</span>}
                                    {i === currentStageIndex && <span className="stage-current-dot" style={{ background: colors.primary }} />}
                                </button>
                            )
                        })}
                    </div>

                    {/* Hero Display */}
                    <div className="hero-display-area">
                        {/* Glow effect */}
                        <div className="hero-glow" style={{ background: colors.glow }} />

                        {/* Hero Illustration */}
                        <div className={`hero-illustration ${!isUnlocked ? 'locked-hero' : 'animate-float'}`}>
                            <div className="hero-emoji-large">
                                {isUnlocked ? emojis[viewingStage] : '🔒'}
                            </div>
                            {/* Stage visual indicator rings */}
                            <div className="hero-rings">
                                {[...Array(viewingStage + 1)].map((_, i) => (
                                    <div
                                        key={i}
                                        className="hero-ring"
                                        style={{
                                            width: `${80 + i * 40}px`,
                                            height: `${80 + i * 40}px`,
                                            borderColor: isUnlocked ? colors.secondary : '#e5e7eb',
                                            animationDelay: `${i * 0.3}s`,
                                        }}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Hero Info */}
                        <div className="hero-info-panel">
                            <div className="hero-stage-badge" style={{ background: `${colors.primary}15`, color: colors.primary }}>
                                {isUnlocked ? '✦ UNLOCKED' : `🔒 LOCKED — ${displayStage.xpRequired} XP needed`}
                            </div>
                            <h2 className="hero-stage-name">{displayStage.name}</h2>
                            <p className="hero-stage-desc">{isUnlocked ? displayStage.description : 'Keep eating healthy to unlock this form!'}</p>

                            {/* Foods */}
                            {isUnlocked && hero?.foods && (
                                <div className="hero-foods">
                                    <div className="hero-foods-label">Power Foods</div>
                                    <div className="hero-foods-list">
                                        {hero.foods.map(f => (
                                            <span key={f} className="food-chip" style={{ background: `${colors.primary}15`, color: colors.primary }}>
                                                {f}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* XP Progress Section */}
                <div className="xp-progress-card">
                    <div className="xp-progress-header">
                        <div>
                            <div className="xp-progress-title">XP PROGRESS</div>
                            <div className="xp-progress-subtitle">
                                {currentStageIndex >= 2
                                    ? '🏆 Max level reached! You\'re legendary!'
                                    : `${(stageXp).toLocaleString()} / ${nextStageXp} XP to Stage ${currentStageIndex + 2}`}
                            </div>
                        </div>
                        <div className="xp-stage-indicators">
                            {stages.map((_, i) => (
                                <div
                                    key={i}
                                    className={`xp-stage-dot ${i <= currentStageIndex ? 'unlocked' : ''}`}
                                    style={i <= currentStageIndex ? { background: colors.primary } : {}}
                                >
                                    {i <= currentStageIndex ? '★' : i + 1}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="xp-bar-track">
                        <div
                            className="xp-bar-fill"
                            style={{
                                width: `${progressPct}%`,
                                background: `linear-gradient(90deg, ${colors.primary}, ${colors.secondary})`,
                            }}
                        >
                            <div className="xp-bar-shine" />
                        </div>
                        {/* Stage markers */}
                        <div className="xp-bar-marker" style={{ left: '33.33%' }}>
                            <div className="xp-marker-line" style={{ background: currentStageIndex >= 1 ? colors.primary : '#d1d5db' }} />
                            <div className="xp-marker-label" style={{ color: currentStageIndex >= 1 ? colors.primary : '#9ca3af' }}>1000</div>
                        </div>
                        <div className="xp-bar-marker" style={{ left: '66.66%' }}>
                            <div className="xp-marker-line" style={{ background: currentStageIndex >= 2 ? colors.primary : '#d1d5db' }} />
                            <div className="xp-marker-label" style={{ color: currentStageIndex >= 2 ? colors.primary : '#9ca3af' }}>2000</div>
                        </div>
                    </div>

                    {/* Stage Labels */}
                    <div className="xp-bar-stages">
                        {stages.map((s, i) => (
                            <div key={i} className={`xp-stage-label ${i === currentStageIndex ? 'current' : ''}`} style={i === currentStageIndex ? { color: colors.primary } : {}}>
                                <span className="xp-stage-emoji">{emojis[i]}</span>
                                <span>{s.title}</span>
                                {i === currentStageIndex && <span className="xp-current-tag" style={{ background: colors.primary }}>NOW</span>}
                            </div>
                        ))}
                    </div>
                </div>

                {/* All Stages Overview */}
                <div className="stages-overview">
                    <div className="stages-overview-title">EVOLUTION JOURNEY</div>
                    <div className="stages-overview-grid">
                        {stages.map((s, i) => {
                            const unlocked = i <= currentStageIndex
                            return (
                                <div
                                    key={i}
                                    className={`stage-overview-card ${unlocked ? 'unlocked' : 'locked'} ${i === currentStageIndex ? 'current' : ''}`}
                                    style={unlocked ? { borderColor: `${colors.primary}40`, background: `${colors.primary}08` } : {}}
                                    onClick={() => setViewingStage(i)}
                                >
                                    <div className="stage-overview-emoji">
                                        {unlocked ? emojis[i] : '🔒'}
                                    </div>
                                    <div className="stage-overview-info">
                                        <div className="stage-overview-num" style={unlocked ? { color: colors.primary } : {}}>Stage {i + 1}</div>
                                        <div className="stage-overview-name">{s.name}</div>
                                        {i > 0 && (
                                            <div className="stage-overview-req">
                                                {unlocked ? '✓ Unlocked' : `${s.xpRequired} XP`}
                                            </div>
                                        )}
                                    </div>
                                    {i === currentStageIndex && (
                                        <div className="stage-overview-current" style={{ background: colors.primary }}>CURRENT</div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* CTA */}
                <div className="profile-cta">
                    <button className="btn-primary profile-cta-btn" onClick={() => navigate('bento')}>
                        🍱 Earn More XP — Build Your Bento!
                    </button>
                    <p className="profile-cta-hint">Complete healthy bento boxes to earn XP and evolve your hero</p>
                </div>

            </div>
        </div>
    )
}
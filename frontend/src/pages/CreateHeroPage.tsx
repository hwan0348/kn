import { useState } from 'react'
import type { Page, HeroData, HeroState } from '../App'
import '../styles/create-hero.css'
import Navbar from '../components/Navbar'

interface Props {
    navigate: (page: Page) => void
    onHeroCreated: (hero: HeroData) => void
    hero: HeroState | null
}

const HEROES: HeroData[] = [
    {
        type: 'Veggie Viking',
        emoji: '🥦',
        superpower: 'Super Strength from Veggies',
        color: '#16a34a',
        foods: ['🥦 Broccoli', '🥕 Carrots', '🥬 Spinach'],
    },
    {
        type: 'Fruit Fighter',
        emoji: '🍎',
        superpower: 'Lightning Speed from Fruits',
        color: '#dc2626',
        foods: ['🍎 Apple', '🍊 Orange', '🍇 Grapes'],
    },
    {
        type: 'Protein Paladin',
        emoji: '🥚',
        superpower: 'Unbreakable Muscles from Protein',
        color: '#d97706',
        foods: ['🥚 Eggs', '🍗 Chicken', '🥜 Peanuts'],
    },
    {
        type: 'Grain Guardian',
        emoji: '🌾',
        superpower: 'All-Day Energy from Grains',
        color: '#b45309',
        foods: ['🌾 Oats', '🍞 Bread', '🍚 Rice'],
    },
]

type Step = 1 | 2 | 3

export default function CreateHeroPage({ navigate, onHeroCreated, hero }: Props) {
    const [step, setStep] = useState<Step>(hero ? 3 : 1)
    const [selectedHero, setSelectedHero] = useState<HeroData | null>(hero)

    const handleSelectHero = (hero: HeroData) => {
        setSelectedHero(hero)
    }

    const handleNext = () => {
        if (step === 1 && selectedHero) setStep(2)
        else if (step === 2) setStep(3)
        else if (step === 3 && selectedHero) {
            onHeroCreated(selectedHero)
            navigate('home')
        }
    }

    return (
        <div className="create-hero-page">
            {/* Navbar */}
            <Navbar
                variant="back"
                title="Create Your Hero"
                onBack={() => step === 1 ? navigate('home') : setStep((step - 1) as Step)}
            />

            <div className="create-hero-content">
                {/* Stepper */}
                <div className="stepper">
                    {[1, 2, 3].map((s) => (
                        <div key={s} className="stepper-item">
                            <div className={`step-circle ${step > s ? 'done' : step === s ? 'active' : ''}`}>
                                {step > s ? '✓' : s}
                            </div>
                            {s < 3 && <div className={`step-line ${step > s ? 'done' : ''}`} />}
                        </div>
                    ))}
                </div>

                {/* Step 1: Choose Your Hero */}
                {step === 1 && (
                    <div className="step-content animate-fade-in-up">
                        <h2 className="step-title">Choose Your Hero</h2>
                        <p className="step-subtitle">Pick the health superhero that speaks to you!</p>

                        <div className="hero-grid">
                            {HEROES.map((hero) => {
                                const isSelected = selectedHero?.type === hero.type
                                return (
                                    <button
                                        key={hero.type}
                                        className={`hero-card ${isSelected ? 'selected' : ''}`}
                                        style={isSelected ? { borderColor: hero.color, background: `${hero.color}10` } : {}}
                                        onClick={() => handleSelectHero(hero)}
                                    >
                                        <span className="hero-card-emoji">{hero.emoji}</span>
                                        <div className="hero-card-name" style={{ color: isSelected ? hero.color : undefined }}>
                                            {hero.type}
                                        </div>
                                        <div className="hero-card-power">{hero.superpower}</div>
                                    </button>
                                )
                            })}
                        </div>

                        {/* Hero detail panel */}
                        {selectedHero && (
                            <div className="hero-detail animate-scale-in" style={{ background: `${selectedHero.color}12`, border: `1.5px solid ${selectedHero.color}40` }}>
                                <span className="hero-detail-emoji">{selectedHero.emoji}</span>
                                <div>
                                    <div className="hero-detail-name" style={{ color: selectedHero.color }}>{selectedHero.type}</div>
                                    <div className="hero-detail-desc">{selectedHero.type} gets power from eating lots of colourful foods every day!</div>
                                    <div className="hero-detail-foods">
                                        {selectedHero.foods.map((f) => (
                                            <span key={f} className="food-pill">{f}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        <button
                            className="btn-primary btn-step-next"
                            disabled={!selectedHero}
                            onClick={handleNext}
                        >
                            Next: Hero Evolution →
                        </button>
                    </div>
                )}

                {/* Step 2: Hero Evolution */}
                {step === 2 && selectedHero && (
                    <div className="step-content animate-fade-in-up">
                        <h2 className="step-title">Hero Evolution</h2>
                        <p className="step-subtitle">See how {selectedHero.type} grows stronger as you earn XP!</p>

                        <div className="evolution-list">
                            {[
                                { stage: 1, label: 'Stage 1', desc: 'Your starting hero', xp: null, suffix: '', locked: false },
                                { stage: 2, label: 'Stage 2', desc: 'Earn 1000 XP to unlock this avatar', xp: 1000, suffix: '✨', locked: true },
                                { stage: 3, label: 'Stage 3', desc: 'Earn 2000 XP to unlock this avatar', xp: 2000, suffix: '👑', locked: true },
                            ].map((item) => (
                                <div
                                    key={item.stage}
                                    className={`evolution-card ${!item.locked ? 'unlocked' : 'locked'}`}
                                    style={!item.locked ? { borderColor: selectedHero.color, background: `${selectedHero.color}10` } : {}}
                                >
                                    <div className="evo-emoji">
                                        {selectedHero.emoji}{item.suffix}
                                    </div>
                                    <div className="evo-info">
                                        <div
                                            className="evo-stage"
                                            style={!item.locked ? { color: selectedHero.color } : {}}
                                        >
                                            {item.label}
                                        </div>
                                        <div className="evo-desc">{item.desc}</div>
                                        {!item.locked ? (
                                            <span className="evo-badge unlocked-badge" style={{ color: selectedHero.color, background: `${selectedHero.color}18` }}>
                                                ✓ Unlocked!
                                            </span>
                                        ) : (
                                            <span className="evo-badge locked-badge">🔒 Locked</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button className="btn-primary btn-step-next" onClick={handleNext}>
                            Next: View Summary →
                        </button>
                    </div>
                )}

                {/* Step 3: Summary */}
                {step === 3 && selectedHero && (
                    <div className="step-content summary-content animate-fade-in-up">
                        <div className="summary-avatar" style={{ background: `${selectedHero.color}18` }}>
                            <span className="summary-emoji">{selectedHero.emoji}</span>
                        </div>
                        <h2 className="step-title">Your Hero is Ready!</h2>
                        <p className="step-subtitle">
                            Say hello to <strong style={{ color: selectedHero.color }}>{selectedHero.type}</strong>!
                        </p>

                        <div className="hero-stats-card" style={{ background: `${selectedHero.color}10`, border: `1.5px solid ${selectedHero.color}30` }}>
                            <div className="stats-header" style={{ color: selectedHero.color }}>
                                ☆ Hero Stats
                            </div>
                            <div className="stats-row">
                                <span className="stats-label">Type:</span>
                                <span className="stats-value" style={{ color: selectedHero.color }}>{selectedHero.type}</span>
                            </div>
                            <div className="stats-row">
                                <span className="stats-label">Superpower:</span>
                                <span className="stats-value">{selectedHero.superpower}</span>
                            </div>
                            <div className="stats-row">
                                <span className="stats-label">Level:</span>
                                <span className="stats-value">1 ⭐</span>
                            </div>
                            <div className="stats-row">
                                <span className="stats-label">Points:</span>
                                <span className="stats-value" style={{ color: selectedHero.color }}>
                                    {'points' in selectedHero ? (selectedHero as HeroState).points : 0} pts
                                </span>
                            </div>
                        </div>

                        <button className="btn-primary btn-step-next" onClick={handleNext}>
                            Return to Home 🏠
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}
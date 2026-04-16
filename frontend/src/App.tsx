import { useState, useEffect } from 'react'
import HomePage from './pages/HomePage'
import CreateHeroPage from './pages/CreateHeroPage'
import BentoBoxPage from './pages/BentoBoxPage'
import './styles/global.css'

export type Page = 'home' | 'create-hero' | 'bento'

export interface HeroData {
    type: string
    emoji: string
    superpower: string
    color: string
    foods: string[]
}

export interface HeroState extends HeroData {
    points: number
}

function App() {
    const [currentPage, setCurrentPage] = useState<Page>('home')
    const [heroData, setHeroData] = useState<HeroState | null>(() => {
        const saved = localStorage.getItem('heroData')
        if (saved) {
            try {
                return JSON.parse(saved)
            } catch (e) { }
        }
        return null
    })

    useEffect(() => {
        if (heroData) {
            localStorage.setItem('heroData', JSON.stringify(heroData))
        }
    }, [heroData])

    const handleHeroCreated = (data: HeroData) => {
        setHeroData({ ...data, points: 0 })
    }

    const navigate = (page: Page) => {
        window.scrollTo(0, 0)
        setCurrentPage(page)
    }

    return (
        <div className="app">
            {currentPage === 'home' && (
                <HomePage navigate={navigate} />
            )}
            {currentPage === 'create-hero' && (
                <CreateHeroPage navigate={navigate} onHeroCreated={handleHeroCreated} hero={heroData} />
            )}
            {currentPage === 'bento' && (
                <BentoBoxPage navigate={navigate} hero={heroData} />
            )}
        </div>
    )
}

export default App
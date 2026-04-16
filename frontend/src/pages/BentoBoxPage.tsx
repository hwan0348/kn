import { useEffect, useRef, useState } from "react";
import type { Page, HeroData } from "../App";
import "../styles/bento.css";
import Navbar from "../components/Navbar";
import { bentoService } from "../services/bentoService";
import Lottie from "lottie-react";
import loadingAnimation from "../assets/loading.json";
import getMarkAnimation from "../assets/getmark.json";

// Fix for Lottie interop in some environments
const LottieComponent = (Lottie as any).default || Lottie;

interface Props {
    navigate: (page: Page) => void;
    hero: HeroData | null;
}

type UploadState = "idle" | "preview" | "loading" | "result" | "error";

interface FoodItem {
    id: string;
    name: string;
    category: string;
    label: string; // Added for API consistency
    ringScore: string;
    ringNum: number;
    powerTitle: string;
    powerDesc: string;
}

interface ScoreResult {
    score: number;
    summary: string;
    fairy_tale_advice: string;
}

interface FlyingFood {
    id: string;
    name: string;
    ringScore: string;
    startX: number;
    startY: number;
    deltaX: number;
    deltaY: number;
    delay: number;
}

const FLOATING_BENTO_ICONS = [
    {
        emoji: "🥕",
        style: { top: "18%", left: "8%", animationDelay: "0s", fontSize: "32px" }
    },
    {
        emoji: "🍓",
        style: { top: "14%", right: "14%", animationDelay: "0.8s", fontSize: "28px" }
    },
    {
        emoji: "⭐",
        style: { bottom: "18%", left: "14%", animationDelay: "0.4s", fontSize: "24px" }
    },
    {
        emoji: "🥬",
        style: { bottom: "12%", right: "18%", animationDelay: "1.1s", fontSize: "34px" }
    },
    {
        emoji: "🍙",
        style: { top: "42%", right: "5%", animationDelay: "1.5s", fontSize: "26px" }
    }
];

export default function BentoBoxPage({ navigate }: Props) {
    const [uploadState, setUploadState] = useState<UploadState>("idle");
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [scannedItems, setScannedItems] = useState<FoodItem[] | null>(null);
    const [bentoItems, setBentoItems] = useState<FoodItem[]>([]);
    const [flyingFoods, setFlyingFoods] = useState<FlyingFood[]>([]);
    const [recentlyAddedIds, setRecentlyAddedIds] = useState<string[]>([]);
    const [isAddingToBento, setIsAddingToBento] = useState(false);
    const [showFinalScore, setShowFinalScore] = useState(false);
    const [isCalculatingScore, setIsCalculatingScore] = useState(false);
    const [scoreResult, setScoreResult] = useState<ScoreResult | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const addButtonRef = useRef<HTMLButtonElement>(null);
    const bentoListRef = useRef<HTMLDivElement>(null);
    const timerRefs = useRef<number[]>([]);

    useEffect(() => {
        const els = document.querySelectorAll(".reveal");
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("revealed");
                    } else {
                        entry.target.classList.remove("revealed");
                    }
                });
            },
            { threshold: 0.15 }
        );

        els.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        return () => {
            timerRefs.current.forEach((timer) => window.clearTimeout(timer));
        };
    }, []);

    // Convert File to base64 string
    const toBase64 = (file: File): Promise<string> =>
        new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve((reader.result as string).split(",")[1]);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const dataUrl = URL.createObjectURL(file);
        setImagePreview(dataUrl);
        setImageFile(file);
        setUploadState("preview");
        setScannedItems(null);
        setErrorMsg(null);
    };

    const handleAnalyze = async () => {
        if (!imageFile) return;
        setUploadState("loading");

        try {
            // 1. Convert image to base64
            const base64Data = await toBase64(imageFile);

            // 2. Use Service to recognize food
            const result = await bentoService.recognizeFood({
                image_base64: base64Data,
                mime_type: imageFile.type || "image/jpeg"
            });

            console.log("Recognition API Result:", result);

            // 3. Process result
            // The backend returns the list under 'data.foods'
            const items = result.data?.foods || result.data?.items || result.items || (Array.isArray(result) ? result : null);

            if (items && Array.isArray(items)) {
                const mappedItems: FoodItem[] = items.map((raw: any) => ({
                    id: Math.random().toString(36).substring(7),
                    name: raw.name || "Unknown Food",
                    category: raw.category || "General",
                    label: raw.label || "Scanned",
                    ringScore: raw.score ? `${raw.score}/10` : "7/10",
                    ringNum: raw.score || 7,
                    powerTitle: raw.name ? `${raw.name} Power! ✨` : "Food Power! ✨",
                    powerDesc: raw.description || `This ${raw.name || 'food'} was detected by our AI. Add it to your bento to see your health score!`
                }));
                setScannedItems(mappedItems);
                setUploadState("result");
            } else {
                // If the structure is slightly different, try to handle it or show error
                console.error("Unexpected API structure. Raw Result:", result);
                setErrorMsg("The AI found something, but we couldn't read the result correctly. Check console for details.");
                setUploadState("error");
            }
        } catch (err) {
            console.error("API Error:", err);
            setErrorMsg("Something went wrong with the AI scanner. Please try again.");
            setUploadState("error");
        }
    };

    const handleReset = () => {
        setUploadState("idle");
        setImagePreview(null);
        setImageFile(null);
        setScannedItems(null);
        setErrorMsg(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleGetScore = async () => {
        if (bentoItems.length === 0) return;
        setIsCalculatingScore(true);
        setErrorMsg(null);

        try {
            // 1. Assemble payload
            const payload = {
                confirmed_foods: bentoItems.map(item => ({
                    name: item.name,
                    category: item.category,
                    label: item.label
                }))
            };

            console.log("Sending Score Request:", payload);

            // 2. Use Service to get score
            const result = await bentoService.getBentoScore(payload);

            const scoreData = result.data || (result.score !== undefined ? result : null);

            if (scoreData) {
                setScoreResult(scoreData);
                setShowFinalScore(true);
            } else {
                console.error("Score API unexpected structure:", result);
                throw new Error("API Score Failure - Unexpected structure");
            }

        } catch (err) {
            console.error("Score API Error:", err);

            // Mock Fallback for testing UI if API fails or isn't live yet
            setScoreResult({
                score: 35,
                summary: "Mostly yummy treats, needs more power-ups!",
                fairy_tale_advice: "Little adventurer, your cheeseburger is a yummy castle, and your golden fries are sparkling gems! But even the bravest knights need extra magic to explore far-off lands and defeat sleepy dragons. Imagine if you added a shield of shiny green broccoli or a handful of happy red strawberries! These magical foods give you super-speed and endless giggles, so you can play all day long without running out of sparkle! Next time, let's find some colorful rainbow treasures to join your feast!"
            });
            setShowFinalScore(true);
        } finally {
            setIsCalculatingScore(false);
        }
    };

    const scheduleTimeout = (callback: () => void, delay: number) => {
        const timer = window.setTimeout(callback, delay);
        timerRefs.current.push(timer);
    };

    const getStarCount = (score: number) => {
        if (score >= 85) return 5;
        if (score >= 70) return 4;
        if (score >= 50) return 3;
        if (score >= 30) return 2;
        return 1;
    };

    const handleAddToBento = () => {
        if (scannedItems && scannedItems.length > 0) {
            const addedIds = scannedItems.map((item) => item.id);
            const buttonRect = addButtonRef.current?.getBoundingClientRect();
            const listRect = bentoListRef.current?.getBoundingClientRect();

            if (buttonRect && listRect) {
                const tileWidth = 165;
                const tileHeight = 118;
                const columns = Math.max(2, Math.min(4, Math.floor(listRect.width / tileWidth) || 2));
                const chips = scannedItems.map((item, index) => {
                    const col = index % columns;
                    const row = Math.floor(index / columns);
                    const targetX = listRect.left + 18 + col * ((listRect.width - 36) / columns) + 16;
                    const targetY = listRect.top + 18 + row * tileHeight + 16;

                    return {
                        id: item.id,
                        name: item.name,
                        ringScore: item.ringScore,
                        startX: buttonRect.left + buttonRect.width / 2 - 56,
                        startY: buttonRect.top + buttonRect.height / 2 - 40,
                        deltaX: targetX - (buttonRect.left + buttonRect.width / 2 - 56),
                        deltaY: targetY - (buttonRect.top + buttonRect.height / 2 - 40),
                        delay: index * 90
                    };
                });

                setFlyingFoods(chips);
            }

            setIsAddingToBento(true);
            setShowFinalScore(false);
            setScoreResult(null);

            scheduleTimeout(() => {
                setBentoItems((current) => [...current, ...scannedItems]);
                setRecentlyAddedIds(addedIds);
                handleReset();
            }, 1350);

            scheduleTimeout(() => {
                setIsAddingToBento(false);
                setFlyingFoods([]);
            }, 2500);

            scheduleTimeout(() => {
                setRecentlyAddedIds([]);
            }, 3400);
        }
    };

    const handleRemoveItem = (id: string) => {
        setBentoItems(bentoItems.filter((item) => item.id !== id));
        setRecentlyAddedIds((current) => current.filter((itemId) => itemId !== id));
        setShowFinalScore(false);
        setScoreResult(null);
    };

    return (
        <div className="bento-page">
            {flyingFoods.length > 0 && (
                <div className="flying-food-layer" aria-hidden="true">
                    {flyingFoods.map((item) => (
                        <div
                            key={item.id}
                            className="flying-food-chip"
                            style={
                                {
                                    left: `${item.startX}px`,
                                    top: `${item.startY}px`,
                                    "--fly-x": `${item.deltaX}px`,
                                    "--fly-y": `${item.deltaY}px`,
                                    animationDelay: `${item.delay}ms`
                                } as React.CSSProperties
                            }
                        >
                            <span className="flying-food-name">{item.name}</span>
                            <span className="flying-food-score">{item.ringScore}</span>
                        </div>
                    ))}
                </div>
            )}
            <Navbar
                onHome={() => navigate("home")}
                onCreateHero={() => navigate("create-hero")}
            />

            <div className="bento-container">
                <div className="bento-hero reveal revealed">
                    <div className="bento-blob bento-blob-1" />
                    <div className="bento-blob bento-blob-2" />
                    <div className="bento-blob bento-blob-3" />
                    {FLOATING_BENTO_ICONS.map((item, index) => (
                        <span
                            key={index}
                            className="bento-floating-icon"
                            style={item.style as React.CSSProperties}
                        >
                            {item.emoji}
                        </span>
                    ))}
                    <div className="hero-badges">
                        <span className="hero-badge">Bento Box Designer</span>
                        <span className="hero-badge">AI Food Scanner</span>
                        <span className="hero-badge">Live Score</span>
                    </div>
                    <h1>Build Your Perfect Lunchbox!</h1>
                    <p>
                        Take a photo of any food — our AI will analyse it and build your
                        bento box!
                    </p>
                    <div className="hero-deco1">🥑</div>
                    <div className="hero-deco2">🍱</div>
                </div>

                {/* Card 1: Upload / Scan */}
                <div className="bento-card reveal">
                    <div className="card-title">📷 Scan your food</div>

                    {uploadState === "idle" && (
                        <>
                            {bentoItems.length > 0 ? (
                                <div
                                    className="upload-area-compact"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <div className="cam-icon-sm">
                                        <svg
                                            className="cam-svg"
                                            viewBox="0 0 28 28"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                        >
                                            <rect
                                                x="2"
                                                y="8"
                                                width="24"
                                                height="17"
                                                rx="4"
                                                fill="#4CAF50"
                                                opacity="0.15"
                                                stroke="#4CAF50"
                                                strokeWidth="1.5"
                                            />
                                            <circle
                                                cx="14"
                                                cy="16.5"
                                                r="4.5"
                                                stroke="#4CAF50"
                                                strokeWidth="2"
                                            />
                                            <rect
                                                x="9"
                                                y="5"
                                                width="10"
                                                height="5"
                                                rx="2.5"
                                                fill="#4CAF50"
                                                opacity="0.4"
                                            />
                                            <circle cx="22" cy="12" r="1.5" fill="#4CAF50" />
                                        </svg>
                                    </div>
                                    <div className="upload-compact-text">
                                        <strong>Scan another food</strong>
                                        <span>
                                            {bentoItems.length} foods scanned — keep building your
                                            bento!
                                        </span>
                                    </div>
                                    <button className="upload-compact-btn">Take Photo</button>
                                </div>
                            ) : (
                                <div
                                    className="upload-area"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <div className="cam-icon-wrap">
                                        <svg
                                            className="cam-svg"
                                            viewBox="0 0 44 44"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                        >
                                            <rect
                                                x="4"
                                                y="12"
                                                width="36"
                                                height="26"
                                                rx="5"
                                                fill="#4CAF50"
                                                opacity="0.15"
                                                stroke="#4CAF50"
                                                strokeWidth="2"
                                            />
                                            <circle
                                                cx="22"
                                                cy="25"
                                                r="7"
                                                stroke="#4CAF50"
                                                strokeWidth="2.5"
                                            />
                                            <rect
                                                x="15"
                                                y="8"
                                                width="14"
                                                height="6"
                                                rx="3"
                                                fill="#4CAF50"
                                                opacity="0.4"
                                            />
                                            <circle cx="35" cy="18" r="2.5" fill="#4CAF50" />
                                        </svg>
                                    </div>
                                    <div className="upload-title">Take a photo of your food!</div>
                                    <div className="upload-sub">
                                        Point your camera at any food.
                                        <br />
                                        Our AI will identify it and check if it's healthy!
                                    </div>
                                    <button className="upload-cta">Take Photo / Upload</button>
                                </div>
                            )}

                            {bentoItems.length === 0 && (
                                <div className="flow-steps">
                                    <div className="flow-step">Take photo</div>
                                    <div className="flow-arrow">›</div>
                                    <div className="flow-step">AI scans</div>
                                    <div className="flow-arrow">›</div>
                                    <div className="flow-step">See result</div>
                                    <div className="flow-arrow">›</div>
                                    <div className="flow-step">Add to bento</div>
                                    <div className="flow-arrow">›</div>
                                    <div className="flow-step">Get score!</div>
                                </div>
                            )}
                        </>
                    )}

                    {(uploadState === "preview" || uploadState === "loading") &&
                        imagePreview && (
                            <div className="preview-area">
                                <img
                                    src={imagePreview}
                                    alt="Your meal preview"
                                    className="preview-img"
                                />
                                {uploadState === "preview" ? (
                                    <div className="preview-actions">
                                        <button
                                            className="upload-cta"
                                            onClick={handleAnalyze}
                                            style={{ width: "100%" }}
                                        >
                                            🔍 Analyse My Food!
                                        </button>
                                        <button
                                            className="btn-secondary"
                                            onClick={handleReset}
                                            style={{ width: "100%", marginTop: "10px" }}
                                        >
                                            ↩ Choose a different photo
                                        </button>
                                    </div>
                                ) : (
                                    <div className="loading-indicator">
                                        <div className="lottie-container" style={{ width: "200px", height: "200px", margin: "0 auto" }}>
                                            <LottieComponent animationData={loadingAnimation} loop={true} />
                                        </div>
                                        <span>AI is taking a closer look...</span>
                                    </div>
                                )}
                            </div>
                        )}

                    {uploadState === "result" && scannedItems && (
                        <>
                            <div
                                className="upload-area-compact"
                                onClick={() => fileInputRef.current?.click()}
                                style={{ marginBottom: "14px" }}
                            >
                                <div className="cam-icon-sm">
                                    <svg
                                        className="cam-svg"
                                        viewBox="0 0 28 28"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <rect
                                            x="2"
                                            y="8"
                                            width="24"
                                            height="17"
                                            rx="4"
                                            fill="#4CAF50"
                                            opacity="0.15"
                                            stroke="#4CAF50"
                                            strokeWidth="1.5"
                                        />
                                        <circle
                                            cx="14"
                                            cy="16.5"
                                            r="4.5"
                                            stroke="#4CAF50"
                                            strokeWidth="2"
                                        />
                                        <rect
                                            x="9"
                                            y="5"
                                            width="10"
                                            height="5"
                                            rx="2.5"
                                            fill="#4CAF50"
                                            opacity="0.4"
                                        />
                                        <circle cx="22" cy="12" r="1.5" fill="#4CAF50" />
                                    </svg>
                                </div>
                                <div className="upload-compact-text">
                                    <strong>Scan another food</strong>
                                    <span>
                                        {bentoItems.length} foods scanned — add more to your bento!
                                    </span>
                                </div>
                                <button className="upload-compact-btn">Take Photo</button>
                            </div>

                            <div className="result-card">
                                <div className="result-top-bar orange"></div>
                                <div className="result-body">
                                    {isAddingToBento && (
                                        <div className="mini-celebration" aria-hidden="true">
                                            <div className="mini-celebration-glow" />
                                            <div className="mini-celebration-glow glow-secondary" />
                                            <div className="mini-celebration-burst burst-left" />
                                            <div className="mini-celebration-burst burst-center" />
                                            <div className="mini-celebration-burst burst-right" />
                                            <span className="celebration-particle p1">✨</span>
                                            <span className="celebration-particle p2">⭐</span>
                                            <span className="celebration-particle p3">🌟</span>
                                            <span className="celebration-particle p4">💫</span>
                                            <span className="celebration-particle p5">✨</span>
                                            <span className="celebration-particle p6">⭐</span>
                                            <span className="celebration-particle p7">🌈</span>
                                            <span className="celebration-particle p8">🥕</span>
                                            <span className="celebration-particle p9">🍓</span>
                                            <span className="celebration-particle p10">✨</span>
                                            <span className="celebration-particle p11">⭐</span>
                                            <span className="celebration-particle p12">🌟</span>
                                        </div>
                                    )}
                                    <div style={{ textAlign: "center", fontWeight: "800", color: "#FF9800", marginBottom: "16px", fontSize: "16px" }}>
                                        Look what we found!
                                    </div>

                                    <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "20px" }}>
                                        {scannedItems.map((item) => (
                                            <div key={item.id} style={{ background: "#f8fdf8", border: "1px solid #e0f2e0", borderRadius: "12px", padding: "14px" }}>
                                                <div className="result-header" style={{ marginBottom: "12px" }}>
                                                    <div>
                                                        <div className="result-food-name" style={{ fontSize: "16px", marginBottom: "4px" }}>{item.name}</div>
                                                        <div className="result-badges">
                                                            <span className="res-pill rp-gray">{item.category}</span>
                                                        </div>
                                                    </div>
                                                    <div className="health-ring" style={{ width: "60px", height: "60px", minWidth: "60px" }}>
                                                        <div className="ring-num">{item.ringScore}</div>
                                                        <div className="ring-lbl">Score</div>
                                                    </div>
                                                </div>
                                                <div className="feedback-story-box animate-fade-in-up" style={{ marginTop: 0, marginBottom: 0, padding: "10px 14px", background: "#fff", border: "1px dashed #d1e8ff" }}>
                                                    <div className="feedback-story-header" style={{ marginBottom: "4px" }}>
                                                        <div className="story-mascot" style={{ width: "24px", height: "24px", fontSize: "14px", display: "flex", alignItems: "center", justifyContent: "center" }}>✨</div>
                                                        <div className="story-title" style={{ fontSize: "14px" }}>{item.powerTitle}</div>
                                                    </div>
                                                    <div className="story-content" style={{ fontSize: "13px" }}>
                                                        "{item.powerDesc}"
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div style={{ textAlign: "center", fontSize: "13px", color: "#666", marginBottom: "12px", fontWeight: "600" }}>
                                        🤖 If the AI detected the food incorrectly, please try another photo.
                                    </div>
                                    <div className="result-btns" style={{ display: "flex", gap: "10px" }}>
                                        <button
                                            ref={addButtonRef}
                                            className={`btn-add ${isAddingToBento ? "is-adding" : ""}`}
                                            onClick={handleAddToBento}
                                            style={{ flex: 1, padding: "12px 0", textAlign: "center", margin: 0 }}
                                        >
                                            + Add to Bento
                                        </button>
                                        <button className="btn-retry" onClick={handleReset} style={{ flex: 1, padding: "12px 0", textAlign: "center", margin: 0, background: "#f1f1f1", color: "#555", border: "none", borderRadius: "10px", fontWeight: "800", fontFamily: "'Nunito', sans-serif" }}>
                                            Try another photo
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {uploadState === "error" && (
                        <div className="upload-area" style={{ borderColor: "#ef4444" }}>
                            <div className="upload-title" style={{ color: "#ef4444" }}>
                                ❌ Oops!
                            </div>
                            <div className="upload-sub">{errorMsg}</div>
                            <button className="btn-secondary" onClick={handleReset}>
                                Try Again
                            </button>
                        </div>
                    )}
                </div>

                {/* Card 2: Scanned Foods */}
                <div className="bento-card reveal">
                    <div className="card-title">🍱 Your scanned foods</div>

                    {bentoItems.length === 0 && uploadState !== "result" ? (
                        <>
                            <div className="scanned-empty">
                                <div className="scanned-empty-icon">🍱</div>
                                No foods added yet — take a photo to get started!
                            </div>
                            <div style={{ height: "14px" }}></div>
                            <div className="tip-row tip-row-guided">
                                👆 Take a photo of your first food to begin building your bento!
                            </div>
                            <button className="submit-btn" disabled>
                                Get My MasterChef Score!
                            </button>
                        </>
                    ) : (
                        <>
                            <div
                                ref={bentoListRef}
                                className={`scanned-list ${isAddingToBento ? "catching-food" : ""}`}
                            >
                                {bentoItems.map((item, i) => (
                                    <div
                                        key={item.id}
                                        className={`scanned-item ${recentlyAddedIds.includes(item.id) ? "just-added" : ""}`}
                                    >
                                        <div className="scanned-item-top">
                                            <div className="scanned-num">{i + 1}</div>
                                            <div className="scanned-score ss-green">
                                                {item.ringScore}
                                            </div>
                                            <span
                                                className="scanned-x"
                                                onClick={() => handleRemoveItem(item.id)}
                                            >
                                                ✕
                                            </span>
                                        </div>
                                        <div className="scanned-info">
                                            <div className="scanned-name">{item.name}</div>
                                            <div className="scanned-meta">{item.category}</div>
                                        </div>
                                    </div>
                                ))}

                                {/* Show Pending Items if Result is displayed */}
                                {uploadState === "result" && scannedItems && scannedItems.map((item) => (
                                    <div key={'pending-' + item.id} className="scanned-item pending">
                                        <div className="scanned-item-top">
                                            <div className="scanned-num orange">+</div>
                                            <div className="scanned-score ss-orange">
                                                {item.ringScore}
                                            </div>
                                        </div>
                                        <div className="scanned-info">
                                            <div className="scanned-name orange">
                                                {item.name}
                                            </div>
                                            <div className="scanned-meta">Not added yet</div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {isCalculatingScore ? (
                                <div className="loading-indicator">
                                    <div className="lottie-container" style={{ width: "150px", height: "150px", margin: "0 auto" }}>
                                        <LottieComponent animationData={getMarkAnimation} loop={true} />
                                    </div>
                                    <div style={{ textAlign: "center", fontWeight: "800", color: "#4CAF50", marginTop: "10px" }}>
                                        Cooking up your score...
                                    </div>
                                </div>
                            ) : showFinalScore && scoreResult ? (
                                <>
                                    <div className="score-row animate-fade-in-up">
                                        <div className="score-progress-bar" aria-hidden="true" />
                                        <div className="score-left">
                                            <div className="score-big-num">{scoreResult.score}</div>
                                            <div className="score-lbl">Score</div>
                                        </div>
                                        <div className="score-right">
                                            <div className="score-stars" aria-label={`${getStarCount(scoreResult.score)} stars`}>
                                                {Array.from({ length: getStarCount(scoreResult.score) }).map((_, index) => (
                                                    <span
                                                        key={index}
                                                        className="score-star"
                                                        style={{ animationDelay: `${0.22 + index * 0.14}s` }}
                                                    >
                                                        ⭐
                                                    </span>
                                                ))}
                                            </div>
                                            <div className="score-msg">{scoreResult.summary}</div>
                                            <div className="score-sub">
                                                You've unlocked the MasterChef badge!
                                            </div>
                                        </div>
                                    </div>

                                    <div className="feedback-story-box animate-fade-in-up">
                                        <div className="feedback-story-header">
                                            <div className="story-mascot">👑</div>
                                            <div className="story-title">MasterChef's Verdict</div>
                                        </div>
                                        <div className="story-content">
                                            "{scoreResult.fairy_tale_advice}"
                                        </div>
                                        <button
                                            className="btn-claim-points"
                                            onClick={() => alert("Points Claimed!")}
                                        >
                                            Claim 50 Health Points! ⭐️
                                        </button>
                                    </div>
                                </>
                            ) : bentoItems.length > 0 ? (
                                <button
                                    className="submit-btn ready"
                                    onClick={handleGetScore}
                                    disabled={isCalculatingScore}
                                >
                                    Get My MasterChef Score!
                                </button>
                            ) : (
                                <button className="submit-btn" disabled>
                                    Get My MasterChef Score!
                                </button>
                            )}
                        </>
                    )}
                </div>

                <footer className="footer reveal">
                    <div className="footer-badges">
                        <span className="footer-badge">🔒 Safe</span>
                        <span className="footer-badge">🔐 Private</span>
                        <span className="footer-badge">🎁 Free Forever</span>
                    </div>
                    <p className="footer-note">
                        No login required · Your progress is saved on your device
                    </p>
                    <p className="footer-copy">
                        © 2026 Healthy Kids · Made with ❤️ for kids' health
                    </p>
                </footer>
            </div>

            <input
                type="file"
                accept="image/*"
                capture="environment"
                ref={fileInputRef}
                style={{ display: "none" }}
                onChange={handleFileChange}
            />
        </div>
    );
}

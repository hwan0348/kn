import { useEffect, useRef, useState } from "react";
import type { Page } from "../App";
import "../styles/home.css";
import Navbar from "../components/Navbar";

interface Props {
  navigate: (page: Page) => void;
}

const FLOATING_FOODS = [
  {
    emoji: "🍎",
    style: { top: "18%", left: "14%", animationDelay: "0s", fontSize: "36px" },
  },
  {
    emoji: "🥕",
    style: {
      top: "12%",
      right: "18%",
      animationDelay: "0.8s",
      fontSize: "32px",
    },
  },
  {
    emoji: "🥦",
    style: {
      bottom: "28%",
      left: "8%",
      animationDelay: "1.4s",
      fontSize: "30px",
    },
  },
  {
    emoji: "🥑",
    style: {
      bottom: "18%",
      right: "10%",
      animationDelay: "0.4s",
      fontSize: "38px",
    },
  },
  {
    emoji: "🍌",
    style: {
      top: "45%",
      right: "6%",
      animationDelay: "1.0s",
      fontSize: "28px",
    },
  },
  {
    emoji: "🌟",
    style: {
      top: "25%",
      left: "42%",
      animationDelay: "0.2s",
      fontSize: "24px",
    },
  },
  {
    emoji: "👑",
    style: {
      top: "20%",
      left: "58%",
      animationDelay: "1.2s",
      fontSize: "26px",
    },
  },
  {
    emoji: "🥗",
    style: { top: "55%", left: "4%", animationDelay: "0.6s", fontSize: "28px" },
  },
];

const OBESITY_DATA = [
  { age: "2-4 yrs", overweight: 12.6, obese: 6.1, combined: 18.7 },
  { age: "5-7 yrs", overweight: 17.8, obese: 7.7, combined: 25.5 },
  { age: "8-11 yrs", overweight: 20.8, obese: 8.1, combined: 28.9 },
];

const GENDER_DATA = [
  { age: "2-4 yrs", boys: 13.6, girls: 24.1 },
  { age: "5-7 yrs", boys: 25.8, girls: 24.3 },
  { age: "8-11 yrs", boys: 29.5, girls: 28.8 },
];

export default function HomePage({ navigate }: Props) {
  const [isWarping, setIsWarping] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  const problemRef = useRef<HTMLDivElement>(null);
  const solutionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("revealed");
          } else {
            e.target.classList.remove("revealed"); // 当元素离开视口时，移除 class，以便下次滚动回来重新触发动画
          }
        });
      },
      { threshold: 0.15 },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="home-page">
      {/* Warp Splash Transition */}
      {isWarping && <div className="warp-transition-overlay" />}

      {/* Navbar */}
      <Navbar
        onBentoBox={() => navigate("bento")}
        onCreateHero={() => navigate("create-hero")}
      />

      {/* Hero Section */}
      <section className="hero-section" ref={heroRef}>
        {/* Gorgeous Animated Background Blobs */}
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="blob blob-3" />

        {FLOATING_FOODS.map((f, i) => (
          <span
            key={i}
            className="floating-food"
            style={f.style as React.CSSProperties}
          >
            {f.emoji}
          </span>
        ))}
        <div className="hero-content">
          <h1 className="hero-title">Become a Health Hero</h1>
          <p className="hero-subtitle">
            Play fun games and learn how to eat healthy food that makes you
            strong and happy
          </p>
          <div className="hero-actions">
            <button
              className="btn-hero-cta"
              onClick={() => {
                setIsWarping(true);
                setTimeout(() => {
                  navigate("create-hero");
                }, 800); // wait for warp transition
              }}
            >
              Let's Go! →
            </button>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="problem-section" ref={problemRef}>
        <div
          className="section-badge"
          style={{ background: "#fce7f3", color: "#be185d" }}
        >
          Chapter 1: The Problem
        </div>
        <h2 className="section-title reveal bounce-typewriter">
          {"Something Important You Should Know"
            .split("")
            .map((char, index) => (
              <span key={index} style={{ animationDelay: `${index * 0.04}s` }}>
                {char === " " ? "\u00A0" : char}
              </span>
            ))}
        </h2>
        <p className="section-subtitle">
          Click each panel to learn more about what's happening
        </p>

        <div className="problem-cards">
          {/* Card 1: 1 in 4 kids */}
          <div className="problem-card reveal">
            <h3 className="problem-card-title">1 in 4 Kids</h3>
            <div className="kids-icons">
              <span className="kid-happy">😆</span>
              <span className="kid-happy">😆</span>
              <span className="kid-happy">😆</span>
              <span className="kid-sad">😩</span>
            </div>
            <div className="kids-silhouettes">
              <div className="kid-sil blue" />
              <div className="kid-sil blue" />
              <div className="kid-sil blue" />
              <div className="kid-sil orange" />
            </div>
            <p className="problem-card-text">
              1 in 4 Australian kids are obese today. That means{" "}
              <strong>1 out of every 4 friends!</strong>
            </p>
          </div>

          {/* Card 2: Diet comparison */}
          <div className="problem-card reveal">
            <h3 className="problem-card-title">
              What Kids Eat Today vs What They Should Eat
            </h3>
            <div className="diet-compare">
              <div className="diet-col healthy">
                <div className="diet-header healthy-header">
                  What You Should Eat Daily
                </div>
                <ul>
                  <li>🍎 Fruits (2-3 servings)</li>
                  <li>🥦 Veggies (3-4 servings)</li>
                  <li>🥚 Protein (2-3 servings)</li>
                  <li>🍞 Grains (3-4 servings)</li>
                </ul>
                <div className="diet-footer healthy-footer">
                  ✓ Balanced & Healthy
                </div>
              </div>
              <div className="diet-col junk">
                <div className="diet-header junk-header">
                  What Many Kids Actually Eat
                </div>
                <ul>
                  <li>🍔 Fast food (too much!)</li>
                  <li>🍭 Treats (way too much!)</li>
                  <li>🥤 Sugary drinks & candy</li>
                  <li>🥗 Healthy food (not enough)</li>
                </ul>
                <div className="diet-footer junk-footer">
                  ✗ Too Much Junk Food!
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Alert Banner */}
        <div className="alert-banner reveal">
          <p>
            Kids today are eating{" "}
            <strong style={{ color: "#dc2626" }}>more junk food</strong> than
            ever before
          </p>
          <p className="alert-sub">
            Things like chips, candy, and soda might taste good, but they don't
            help our bodies grow strong
          </p>
        </div>

        {/* Charts */}
        <div className="charts-grid">
          {/* Chart 1 */}
          <div className="chart-card reveal">
            <div className="chart-header">
              <span>📊</span>
              <div>
                <div className="chart-title">Overweight & Obese by Age</div>
                <div className="chart-subtitle">
                  % of Australian children aged 2–11
                </div>
              </div>
            </div>
            <div className="chart-legend">
              <span>
                <span className="dot" style={{ background: "#f59e0b" }} />{" "}
                Overweight
              </span>
              <span>
                <span className="dot" style={{ background: "#ef4444" }} /> Obese
              </span>
            </div>
            <div className="bar-chart">
              {OBESITY_DATA.map((d) => (
                <div key={d.age} className="bar-group">
                  <div className="bars">
                    <div className="bar-wrap">
                      <span className="bar-label">{d.overweight}%</span>
                      <div
                        className="bar overweight-bar"
                        style={
                          {
                            "--target-height": `${d.overweight * 3}px`,
                          } as React.CSSProperties
                        }
                      />
                    </div>
                    <div className="bar-wrap">
                      <span className="bar-label">{d.obese}%</span>
                      <div
                        className="bar obese-bar"
                        style={
                          {
                            "--target-height": `${d.obese * 3}px`,
                          } as React.CSSProperties
                        }
                      />
                    </div>
                  </div>
                  <div className="bar-age">{d.age}</div>
                </div>
              ))}
            </div>
            <div className="combined-row">
              {OBESITY_DATA.map((d) => (
                <div key={d.age} className="combined-chip">
                  <span className="chip-age">{d.age}</span>
                  <span className="chip-val">{d.combined}%</span>
                  <span className="chip-label">combined</span>
                </div>
              ))}
            </div>
            <div className="chart-source">
              Source: children_obesity_age_2_to_11.csv
            </div>
          </div>

          {/* Chart 2 */}
          <div className="chart-card reveal">
            <div className="chart-header">
              <span>🚻</span>
              <div>
                <div className="chart-title">Boys vs Girls by Age</div>
                <div className="chart-subtitle">
                  % of Australian children aged 2–11
                </div>
              </div>
            </div>
            <div className="chart-legend">
              <span>
                <span className="dot" style={{ background: "#3b82f6" }} /> Boys
              </span>
              <span>
                <span className="dot" style={{ background: "#ec4899" }} /> Girls
              </span>
            </div>
            <div className="bar-chart">
              {GENDER_DATA.map((d) => (
                <div key={d.age} className="bar-group">
                  <div className="bars">
                    <div className="bar-wrap">
                      <span className="bar-label">{d.boys}%</span>
                      <div
                        className="bar boys-bar"
                        style={
                          {
                            "--target-height": `${d.boys * 3}px`,
                          } as React.CSSProperties
                        }
                      />
                    </div>
                    <div className="bar-wrap">
                      <span className="bar-label">{d.girls}%</span>
                      <div
                        className="bar girls-bar"
                        style={
                          {
                            "--target-height": `${d.girls * 3}px`,
                          } as React.CSSProperties
                        }
                      />
                    </div>
                  </div>
                  <div className="bar-age">{d.age}</div>
                </div>
              ))}
            </div>
            <div className="gender-tabs">
              {GENDER_DATA.map((d) => (
                <div key={d.age} className="gender-tab">
                  {d.age}
                </div>
              ))}
            </div>
            <div className="chart-source">
              Source: children_obesity_age_2_to_11.csv
            </div>
          </div>
        </div>
      </section>

      {/* Solution Section */}
      <section className="solution-section" ref={solutionRef}>
        <div
          className="section-badge"
          style={{ background: "#dcfce7", color: "#166534" }}
        >
          Chapter 2: The Solution
        </div>
        <h2 className="section-title reveal playful-typewriter">
          {"We Made Learning Fun!".split("").map((char, index) => (
            <span key={index} style={{ animationDelay: `${index * 0.05}s` }}>
              {char === " " ? "\u00A0" : char}
            </span>
          ))}
        </h2>
        <p className="section-subtitle">
          Play interactive games that teach you about healthy eating. No boring
          lessons—just fun!
        </p>

        <div className="solution-cards">
          <div className="solution-card reveal">
            <div className="solution-icon">🦸</div>
            <h3>Choose Your Hero</h3>
            <p>Pick a health superhero to guide your journey</p>
          </div>
          <div
            className="solution-card reveal"
            style={{ transitionDelay: "0.15s" }}
          >
            <div className="solution-icon">🍱</div>
            <h3>Build Healthy Meals</h3>
            <p>Create balanced lunchboxes and learn nutrition</p>
          </div>
          <div
            className="solution-card reveal"
            style={{ transitionDelay: "0.3s" }}
          >
            <div className="solution-icon">⭐</div>
            <h3>Level Up & Win</h3>
            <p>Earn points and become a Health Hero</p>
          </div>
        </div>

        <button
          className="btn-adventure"
          onClick={() => {
            setIsWarping(true);
            setTimeout(() => {
              navigate("create-hero");
            }, 800);
          }}
        >
          Choose Your Hero Now 🚀
        </button>
      </section>

      {/* Footer */}
      <footer className="footer">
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
  );
}
